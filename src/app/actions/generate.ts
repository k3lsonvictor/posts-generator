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

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

type GeneratorSupabaseClient = Awaited<ReturnType<typeof createClient>>;

type GenerationTracking = {
  templateId: string,
  category: string,
  format: string,
  inputMetadata?: Record<string, unknown>,
};

async function executeTrackedGeneration<T>(
  supabase: GeneratorSupabaseClient,
  tracking: GenerationTracking,
  operation: () => Promise<T>,
): Promise<{ result: T; remainingCredits: number }> {
  const { data: generationJobId, error: startError } = await supabase.rpc(
    "start_generation_job",
    {
      p_template_id: tracking.templateId,
      p_category: tracking.category,
      p_format: tracking.format,
      p_input_metadata: { ...tracking.inputMetadata, channel: "web" },
    },
  );

  if (startError || typeof generationJobId !== "string") {
    throw new Error(startError?.message || "Não foi possível iniciar o registro da geração.");
  }

  try {
    const result = await operation();
    try {
      const { error } = await supabase.rpc("record_web_generation_image", {
        p_generation_job_id: generationJobId,
      });
      if (error) console.warn("[generation_jobs] Falha ao registrar imagem gerada.", error.code);
    } catch {
      console.warn("[generation_jobs] Falha ao registrar imagem gerada.");
    }
    const { data: remainingCredits, error: completeError } = await supabase.rpc(
      "complete_generation_job",
      {
        p_generation_job_id: generationJobId,
        p_output_metadata: { result_type: "generated_image" },
      },
    );

    if (completeError || typeof remainingCredits !== "number") {
      throw new Error(
        completeError?.message || "O Supabase retornou um saldo de créditos inválido.",
      );
    }

    return { result, remainingCredits };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha não informada";
    const { error: failError } = await supabase.rpc("fail_generation_job", {
      p_generation_job_id: generationJobId,
      p_error_message: message,
      p_error_metadata: {},
    });

    if (failError) {
      console.error("[generation_jobs] Não foi possível registrar a falha:", failError);
    }

    throw error;
  }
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
      } catch {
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

    const { result, remainingCredits: finalCredits } = await executeTrackedGeneration(
      supabase,
      {
        templateId: data.templateId,
        category: categoryName,
        format: data.dimension,
        inputMetadata: {
          has_human_model: data.hasHumanModel ?? false,
          image_count: productImages.length,
          is_wish_post: data.isWishPost ?? false,
        },
      },
      () => generatePost(data, { logoUrl, contactNumber, instagramProfile, niche: userNiche }),
    );

    return {
      success: true,
      data: result,
      updatedCredits: finalCredits,
    };
  } catch (error: unknown) {
    console.error("Erro na Server Action generatePostAction:", error);
    return {
      success: false,
      error: errorMessage(error, "Ocorreu um erro inesperado ao gerar o post."),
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

    const { result, remainingCredits: finalCredits } = await executeTrackedGeneration(
      supabase,
      {
        templateId: "enhance-image",
        category: "Aprimoramento",
        format: data.dimension ?? "original",
        inputMetadata: { has_instructions: Boolean(data.instructions) },
      },
      () => enhanceProductImage(
        data.productImage,
        data.instructions,
        data.primaryColor,
        data.secondaryColor,
        data.dimension,
      ),
    );

    return {
      success: true,
      data: result,
      updatedCredits: finalCredits,
    };
  } catch (error: unknown) {
    console.error("Erro na Server Action enhanceImageAction:", error);
    return {
      success: false,
      error: errorMessage(error, "Ocorreu um erro inesperado ao melhorar a imagem."),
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

    const { result, remainingCredits: finalCredits } = await executeTrackedGeneration(
      supabase,
      {
        templateId: "remove-background",
        category: "Edição de imagem",
        format: "original",
      },
      () => removeProductBackground(data.productImage),
    );

    return {
      success: true,
      data: result,
      updatedCredits: finalCredits,
    };
  } catch (error: unknown) {
    console.error("Erro na Server Action removeBackgroundAction:", error);
    return {
      success: false,
      error: errorMessage(error, "Ocorreu um erro inesperado ao remover o fundo da imagem."),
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

    const { result, remainingCredits: finalCredits } = await executeTrackedGeneration(
      supabase,
      {
        templateId: "virtual-model",
        category: "Modelo virtual",
        format: data.styleType,
        inputMetadata: {
          gender: data.gender,
          is_back_view: data.isBackView ?? false,
        },
      },
      () => dressVirtualModel(
        data.productImage,
        data.gender,
        data.styleType,
        data.poseScenario,
        data.isBackView,
      ),
    );

    return {
      success: true,
      data: result,
      updatedCredits: finalCredits,
    };
  } catch (error: unknown) {
    console.error("Erro na Server Action dressVirtualModelAction:", error);
    return {
      success: false,
      error: errorMessage(error, "Ocorreu um erro inesperado ao vestir o modelo virtual."),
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

    const { result, remainingCredits: finalCredits } = await executeTrackedGeneration(
      supabase,
      {
        templateId: "free-creation",
        category: "Criação livre",
        format: data.dimension,
        inputMetadata: { has_product_image: Boolean(data.productImage) },
      },
      () => generateFreePost(
        data,
        { logoUrl, contactNumber, instagramProfile, niche: userNiche },
      ),
    );

    return {
      success: true,
      data: result,
      updatedCredits: finalCredits,
    };
  } catch (error: unknown) {
    console.error("Erro na Server Action generateFreePostAction:", error);
    return {
      success: false,
      error: errorMessage(error, "Ocorreu um erro inesperado ao gerar o post."),
    };
  }
}
