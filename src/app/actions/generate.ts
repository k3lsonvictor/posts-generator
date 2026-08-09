"use server";

import { generatePost, validateApiKey, enhanceProductImage, removeProductBackground, dressVirtualModel, generateFreePost } from "@/services/openai";
import { PostGenerationData, GeneratedPostResponse } from "@/types";
import { TEMPLATES, isMultiImageTemplate, getMaxImagesForTemplate, isStoryTextOnlyTemplate } from "@/lib/templates";
import { createClient } from "@/lib/supabase/server";
import { getGeneratorContext } from "@/lib/supabase/generator-context";

export interface ActionResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  updatedCredits?: number;
}

/**
 * Registra o log de geração na tabela 'geracoes_logs' em segundo plano de forma não-bloqueante.
 */
async function logGenerationInBackground(
  supabase: any,
  templateId: string,
  format: string,
  hasHumanModel: boolean
) {
  try {
    const template = TEMPLATES.find((t) => t.id === templateId);
    const categoryName = template?.category || template?.subcategory || "Geral";

    await supabase.from("geracoes_logs").insert({
      template_id: templateId,
      category: categoryName,
      format: format,
      has_human_model: hasHumanModel ?? false,
    });
  } catch (err) {
    console.error("[geracoes_logs] Erro ao gravar log de geração em segundo plano:", err);
  }
}

async function consumeGenerationCredit(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: remainingCredits, error } =
    await supabase.rpc("consume_generation_credit");

  if (error) {
    throw new Error(error.message || "Não foi possível consumir o crédito da geração.");
  }

  if (typeof remainingCredits !== "number") {
    throw new Error("O Supabase retornou um saldo de créditos inválido.");
  }

  return remainingCredits;
}

export async function generatePostAction(
  data: PostGenerationData
): Promise<ActionResponse<GeneratedPostResponse>> {
  try {
    // Allow productImages to be empty for story templates but parse it if available
    let productImages: string[] = [];
    if (data.productImages) {
      try {
        productImages = JSON.parse(data.productImages);
      } catch (e) {
        return { success: false, error: "Formato de imagem inválido." };
      }
    }
    if (!data.templateId) {
      return { success: false, error: "O template é obrigatório." };
    }
    if (!data.dimension || !["1:1", "3:4", "9:16"].includes(data.dimension)) {
      return { success: false, error: "A dimensão do post é obrigatória e deve ser válida." };
    }

    // Validate images count based on template category/subcategory
    const template = TEMPLATES.find((t) => t.id === data.templateId);
    if (!template) {
      return { success: false, error: "O template selecionado é inválido." };
    }

    const min = isStoryTextOnlyTemplate(template) ? 0 : 1;
    const max = getMaxImagesForTemplate(template);
    const categoryName = template.subcategory || template.category || "Produto";
    const isStoryTextOnly = isStoryTextOnlyTemplate(template);

    if (!isStoryTextOnly && (!productImages || productImages.length === 0)) {
      return { success: false, error: "A imagem do produto é obrigatória." };
    }

    if (productImages.length < min || productImages.length > max) {
      return {
        success: false,
        error: `Número de imagens inválido para o template selecionado (${categoryName}). Permitido de ${min} a ${max}.`,
      };
    }

    const showMultipleProducts = isMultiImageTemplate(template) && productImages.length > 1;

    if (!isStoryTextOnly) {
      if (showMultipleProducts) {
      if (!data.products || data.products.length !== productImages.length) {
        return { success: false, error: "Informações de todos os produtos são obrigatórias." };
      }
      for (const prod of data.products) {
        if (!prod.name || prod.name.trim().length < 2) {
          return { success: false, error: "O nome de cada produto deve ter pelo menos 2 caracteres." };
        }
        if (!data.isWishPost && (!prod.price || !prod.price.trim())) {
          return { success: false, error: "O preço de cada produto é obrigatório." };
        }
      }
    } else {
      if (!data.productName || !data.productName.trim()) {
        return { success: false, error: "O nome do produto é obrigatório." };
      }
      if (!data.isWishPost && (!data.price || !data.price.trim())) {
        return { success: false, error: "O preço do produto é obrigatório." };
      }
    }
    }

    // 2. Validate API key presence
    const isKeyValid = await validateApiKey();
    if (!isKeyValid) {
      return {
        success: false,
        error:
          "A chave de API da OpenAI é inválida ou não foi configurada. Por favor, verifique suas variáveis de ambiente no servidor.",
      };
    }

    // Fetch the generator access, brand and credit account for the logged-in user.
    let logoUrl = "";
    let contactNumber = "";
    let instagramProfile = "";
    let userCredits = 0;
    let isPlanActive = false;
    let userNiche = "";

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const generatorContext = await getGeneratorContext(supabase, user.id);

      if (generatorContext.accessStatus === "pending" || !generatorContext.organizationId) {
        return {
          success: false,
          error: "Sua conta ainda está em análise pela nossa equipe. Aguarde a aprovação do cadastro.",
        };
      }

      logoUrl = generatorContext.brand?.logoPath ?? "";
      contactNumber = generatorContext.brand?.contactNumber ?? "";
      instagramProfile = generatorContext.brand?.instagramHandle ?? "";
      userNiche = generatorContext.brand?.niche ?? "";
      userCredits = generatorContext.credits;
      isPlanActive = generatorContext.isAccessActive;

      if (!data.primaryColor && generatorContext.brand?.primaryColor) {
        data.primaryColor = generatorContext.brand.primaryColor;
      }
      if (!data.secondaryColor && generatorContext.brand?.secondaryColor) {
        data.secondaryColor = generatorContext.brand.secondaryColor;
      }
    }

    // Check if plan is active
    if (user && !isPlanActive) {
      return {
        success: false,
        error: "Seu plano está inativo. Ative seu plano para continuar gerando posts.",
      };
    }

    // Check credit balance
    if (userCredits <= 0) {
      return {
        success: false,
        error: "Você não possui créditos suficientes para gerar posts. Saldo atual: 0 créditos.",
      };
    }

    // 3. Execute the post generation orchestration
    const result = await generatePost(data, { logoUrl, contactNumber, instagramProfile, niche: userNiche });

    // Registra o log de geração em segundo plano (não-bloqueante)
    logGenerationInBackground(supabase, data.templateId, data.dimension, data.hasHumanModel);

    const finalCredits = user
      ? await consumeGenerationCredit(supabase)
      : userCredits;

    return {
      success: true,
      data: result,
      updatedCredits: finalCredits,
    };
  } catch (error: any) {
    console.error("Erro na Server Action generatePostAction:", error);
    return {
      success: false,
      error: error.message || "Ocorreu um erro inesperado ao gerar o post.",
    };
  }
}

export async function enhanceImageAction(data: {
  productImage: string;
  instructions?: string;
  primaryColor?: string;
  secondaryColor?: string;
  dimension?: "1:1" | "3:4" | "9:16";
}): Promise<ActionResponse<GeneratedPostResponse>> {
  try {
    if (!data.productImage) {
      return { success: false, error: "A imagem do produto é obrigatória." };
    }

    const isKeyValid = await validateApiKey();
    if (!isKeyValid) {
      return {
        success: false,
        error: "A chave de API da OpenAI é inválida ou não foi configurada. Por favor, verifique suas variáveis de ambiente no servidor.",
      };
    }

    // Fetch user and check credits
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    let userCredits = 0;
    let isPlanActive = false;
    if (user) {
      const generatorContext = await getGeneratorContext(supabase, user.id);
      if (generatorContext.accessStatus === "pending" || !generatorContext.organizationId) {
        return {
          success: false,
          error: "Sua conta ainda está em análise pela nossa equipe. Aguarde a aprovação do cadastro.",
        };
      }
      userCredits = generatorContext.credits;
      isPlanActive = generatorContext.isAccessActive;
    }

    // Check if plan is active
    if (user && !isPlanActive) {
      return {
        success: false,
        error: "Seu plano está inativo. Ative seu plano para continuar melhorando imagens.",
      };
    }

    if (userCredits <= 0) {
      return {
        success: false,
        error: "Você não possui créditos suficientes para melhorar imagens. Saldo atual: 0 créditos.",
      };
    }

    const result = await enhanceProductImage(
      data.productImage,
      data.instructions,
      data.primaryColor,
      data.secondaryColor,
      data.dimension
    );

    const finalCredits = user
      ? await consumeGenerationCredit(supabase)
      : userCredits;

    return {
      success: true,
      data: result,
      updatedCredits: finalCredits,
    };
  } catch (error: any) {
    console.error("Erro na Server Action enhanceImageAction:", error);
    return {
      success: false,
      error: error.message || "Ocorreu um erro inesperado ao melhorar a imagem.",
    };
  }
}

export async function removeBackgroundAction(data: {
  productImage: string;
}): Promise<ActionResponse<GeneratedPostResponse>> {
  try {
    if (!data.productImage) {
      return { success: false, error: "A imagem do produto é obrigatória." };
    }

    const isKeyValid = await validateApiKey();
    if (!isKeyValid) {
      return {
        success: false,
        error: "A chave de API da OpenAI é inválida ou não foi configurada. Por favor, verifique suas variáveis de ambiente no servidor.",
      };
    }

    // Fetch user and check credits
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    let userCredits = 0;
    let isPlanActive = false;
    if (user) {
      const generatorContext = await getGeneratorContext(supabase, user.id);
      if (generatorContext.accessStatus === "pending" || !generatorContext.organizationId) {
        return {
          success: false,
          error: "Sua conta ainda está em análise pela nossa equipe. Aguarde a aprovação do cadastro.",
        };
      }
      userCredits = generatorContext.credits;
      isPlanActive = generatorContext.isAccessActive;
    }

    // Check if plan is active
    if (user && !isPlanActive) {
      return {
        success: false,
        error: "Seu plano está inativo. Ative seu plano para continuar removendo o fundo de imagens.",
      };
    }

    if (userCredits <= 0) {
      return {
        success: false,
        error: "Você não possui créditos suficientes para remover o fundo de imagens. Saldo atual: 0 créditos.",
      };
    }

    const result = await removeProductBackground(data.productImage);

    const finalCredits = user
      ? await consumeGenerationCredit(supabase)
      : userCredits;

    return {
      success: true,
      data: result,
      updatedCredits: finalCredits,
    };
  } catch (error: any) {
    console.error("Erro na Server Action removeBackgroundAction:", error);
    return {
      success: false,
      error: error.message || "Ocorreu um erro inesperado ao remover o fundo da imagem.",
    };
  }
}

export async function dressVirtualModelAction(data: {
  productImage: string;
  gender: "man" | "woman";
  styleType: "studio" | "ugc";
  poseScenario?: string;
  isBackView?: boolean;
}): Promise<ActionResponse<GeneratedPostResponse>> {
  try {
    if (!data.productImage) {
      return { success: false, error: "A imagem do produto é obrigatória." };
    }

    const isKeyValid = await validateApiKey();
    if (!isKeyValid) {
      return {
        success: false,
        error: "A chave de API da OpenAI é inválida ou não foi configurada. Por favor, verifique suas variáveis de ambiente no servidor.",
      };
    }

    // Fetch user and check credits
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    let userCredits = 0;
    let isPlanActive = false;
    if (user) {
      const generatorContext = await getGeneratorContext(supabase, user.id);
      if (generatorContext.accessStatus === "pending" || !generatorContext.organizationId) {
        return {
          success: false,
          error: "Sua conta ainda está em análise pela nossa equipe. Aguarde a aprovação do cadastro.",
        };
      }
      userCredits = generatorContext.credits;
      isPlanActive = generatorContext.isAccessActive;
    }

    // Check if plan is active
    if (user && !isPlanActive) {
      return {
        success: false,
        error: "Seu plano está inativo. Ative seu plano para continuar vestindo modelos virtuais.",
      };
    }

    if (userCredits < 1) {
      return {
        success: false,
        error: `Você não possui créditos suficientes para vestir o modelo virtual. Saldo atual: ${userCredits} créditos. Necessário: 1 crédito.`,
      };
    }

    const result = await dressVirtualModel(
      data.productImage,
      data.gender,
      data.styleType,
      data.poseScenario,
      data.isBackView
    );

    const finalCredits = user
      ? await consumeGenerationCredit(supabase)
      : userCredits;

    return {
      success: true,
      data: result,
      updatedCredits: finalCredits,
    };
  } catch (error: any) {
    console.error("Erro na Server Action dressVirtualModelAction:", error);
    return {
      success: false,
      error: error.message || "Ocorreu um erro inesperado ao vestir o modelo virtual.",
    };
  }
}

export async function generateFreePostAction(data: {
  prompt: string;
  productImage?: string;
  primaryColor?: string;
  secondaryColor?: string;
  dimension: "1:1" | "3:4" | "9:16";
}): Promise<ActionResponse<GeneratedPostResponse>> {
  try {
    if (!data.prompt || data.prompt.trim().length < 3) {
      return { success: false, error: "O texto da criação livre deve ter pelo menos 3 caracteres." };
    }

    const isKeyValid = await validateApiKey();
    if (!isKeyValid) {
      return {
        success: false,
        error: "A chave de API da OpenAI é inválida ou não foi configurada. Por favor, verifique suas variáveis de ambiente no servidor.",
      };
    }

    // Fetch user and check credits
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    let logoUrl = "";
    let contactNumber = "";
    let instagramProfile = "";
    let userCredits = 0;
    let isPlanActive = false;
    let userNiche = "";

    if (user) {
      const generatorContext = await getGeneratorContext(supabase, user.id);
      if (generatorContext.accessStatus === "pending" || !generatorContext.organizationId) {
        return {
          success: false,
          error: "Sua conta ainda está em análise pela nossa equipe. Aguarde a aprovação do cadastro.",
        };
      }

      logoUrl = generatorContext.brand?.logoPath ?? "";
      contactNumber = generatorContext.brand?.contactNumber ?? "";
      instagramProfile = generatorContext.brand?.instagramHandle ?? "";
      userNiche = generatorContext.brand?.niche ?? "";
      userCredits = generatorContext.credits;
      isPlanActive = generatorContext.isAccessActive;

      if (!data.primaryColor && generatorContext.brand?.primaryColor) {
        data.primaryColor = generatorContext.brand.primaryColor;
      }
      if (!data.secondaryColor && generatorContext.brand?.secondaryColor) {
        data.secondaryColor = generatorContext.brand.secondaryColor;
      }
    }

    // Check if plan is active
    if (user && !isPlanActive) {
      return {
        success: false,
        error: "Seu plano está inativo. Ative seu plano para continuar gerando posts.",
      };
    }

    if (userCredits <= 0) {
      return {
        success: false,
        error: "Você não possui créditos suficientes para gerar posts. Saldo atual: 0 créditos.",
      };
    }

    const result = await generateFreePost(data, { logoUrl, contactNumber, instagramProfile, niche: userNiche });

    // Log generation in background
    logGenerationInBackground(supabase, "free-creation", data.dimension, false);

    const finalCredits = user
      ? await consumeGenerationCredit(supabase)
      : userCredits;

    return {
      success: true,
      data: result,
      updatedCredits: finalCredits,
    };
  } catch (error: any) {
    console.error("Erro na Server Action generateFreePostAction:", error);
    return {
      success: false,
      error: error.message || "Ocorreu um erro inesperado ao gerar o post.",
    };
  }
}
