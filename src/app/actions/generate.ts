"use server";

import { generatePost, validateApiKey, enhanceProductImage, removeProductBackground } from "@/services/openai";
import {
  PostGenerationData,
  GeneratedPostResponse,
  BatchGenerationData,
  BatchGenerationResponse,
  BatchGenerationResultItem,
} from "@/types";
import { TEMPLATES, isMultiImageTemplate, getMaxImagesForTemplate } from "@/lib/templates";
import { createClient } from "@/lib/supabase/server";

export interface ActionResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  updatedCredits?: number;
}

export async function generatePostAction(
  data: PostGenerationData
): Promise<ActionResponse<GeneratedPostResponse>> {
  try {
    // 1. Basic validation of inputs on server side
    if (!data.productImages) {
      return { success: false, error: "A imagem do produto é obrigatória." };
    }
    let productImages: string[] = [];
    try {
      productImages = JSON.parse(data.productImages);
    } catch (e) {
      return { success: false, error: "Formato de imagem inválido." };
    }

    if (!productImages || productImages.length === 0) {
      return { success: false, error: "A imagem do produto é obrigatória." };
    }
    if (!data.cta.trim()) {
      return { success: false, error: "O CTA é obrigatório." };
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

    const min = 1;
    const max = getMaxImagesForTemplate(template);
    const categoryName = template.subcategory || template.category || "Produto";

    if (productImages.length < min || productImages.length > max) {
      return {
        success: false,
        error: `Número de imagens inválido para o template selecionado (${categoryName}). Permitido de ${min} a ${max}.`,
      };
    }

    const showMultipleProducts = isMultiImageTemplate(template) && productImages.length > 1;

    if (showMultipleProducts) {
      if (!data.products || data.products.length !== productImages.length) {
        return { success: false, error: "Informações de todos os produtos são obrigatórias." };
      }
      for (const prod of data.products) {
        if (!prod.name || prod.name.trim().length < 2) {
          return { success: false, error: "O nome de cada produto deve ter pelo menos 2 caracteres." };
        }
        if (!prod.price || !prod.price.trim()) {
          return { success: false, error: "O preço de cada produto é obrigatório." };
        }
      }
    } else {
      if (!data.productName || !data.productName.trim()) {
        return { success: false, error: "O nome do produto é obrigatório." };
      }
      if (!data.price || !data.price.trim()) {
        return { success: false, error: "O preço do produto é obrigatório." };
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

    // Fetch profile details from Supabase if user is logged in
    let logoUrl = "";
    let contactNumber = "";
    let instagramProfile = "";
    let userCredits = 30;
    let isPlanActive = false;

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profile) {
        if (profile.is_approved !== true) {
          return {
            success: false,
            error: "Sua conta ainda está em análise pela nossa equipe. Aguarde a aprovação do cadastro.",
          };
        }
        logoUrl = profile.logo_url || "";
        contactNumber = profile.contact_number || "";
        instagramProfile = profile.instagram_profile || "";
        userCredits = profile.credits !== undefined && profile.credits !== null ? profile.credits : 30;
        isPlanActive = profile.plan_active !== undefined && profile.plan_active !== null ? profile.plan_active : false;

        if (!data.primaryColor && profile.primary_color) {
          data.primaryColor = profile.primary_color;
        }
        if (!data.secondaryColor && profile.secondary_color) {
          data.secondaryColor = profile.secondary_color;
        }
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
    const result = await generatePost(data, { logoUrl, contactNumber, instagramProfile });

    // Deduct credits and update DB
    const finalCredits = userCredits - 1;
    if (user) {
      await supabase
        .from("profiles")
        .update({ credits: finalCredits })
        .eq("id", user.id);
    }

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

    let userCredits = 30;
    let isPlanActive = false;
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      
      if (profile) {
        if (profile.is_approved !== true) {
          return {
            success: false,
            error: "Sua conta ainda está em análise pela nossa equipe. Aguarde a aprovação do cadastro.",
          };
        }
        userCredits = profile.credits !== undefined && profile.credits !== null ? profile.credits : 30;
        isPlanActive = profile.plan_active !== undefined && profile.plan_active !== null ? profile.plan_active : false;
      }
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
      data.secondaryColor
    );

    // Deduct credits and update DB
    const finalCredits = userCredits - 1;
    if (user) {
      await supabase
        .from("profiles")
        .update({ credits: finalCredits })
        .eq("id", user.id);
    }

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

    let userCredits = 30;
    let isPlanActive = false;
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      
      if (profile) {
        if (profile.is_approved !== true) {
          return {
            success: false,
            error: "Sua conta ainda está em análise pela nossa equipe. Aguarde a aprovação do cadastro.",
          };
        }
        userCredits = profile.credits !== undefined && profile.credits !== null ? profile.credits : 30;
        isPlanActive = profile.plan_active !== undefined && profile.plan_active !== null ? profile.plan_active : false;
      }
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

    // Deduct credits and update DB
    const finalCredits = userCredits - 1;
    if (user) {
      await supabase
        .from("profiles")
        .update({ credits: finalCredits })
        .eq("id", user.id);
    }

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

export async function generateBatchPostsAction(
  data: BatchGenerationData
): Promise<BatchGenerationResponse> {
  try {
    if (!data.products || data.products.length === 0) {
      return { success: false, results: [], error: "Pelo menos um produto é obrigatório no lote." };
    }
    if (!data.cta || !data.cta.trim()) {
      return { success: false, results: [], error: "O CTA é obrigatório." };
    }
    if (!data.templateId) {
      return { success: false, results: [], error: "O template é obrigatório." };
    }

    const template = TEMPLATES.find((t) => t.id === data.templateId);
    if (!template) {
      return { success: false, results: [], error: "O template selecionado é inválido." };
    }

    const isKeyValid = await validateApiKey();
    if (!isKeyValid) {
      return {
        success: false,
        results: [],
        error: "A chave de API da OpenAI é inválida ou não foi configurada.",
      };
    }

    let logoUrl = "";
    let contactNumber = "";
    let instagramProfile = "";
    let userCredits = 30;
    let isPlanActive = false;

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profile) {
        if (profile.is_approved !== true) {
          return {
            success: false,
            results: [],
            error: "Sua conta ainda está em análise pela nossa equipe. Aguarde a aprovação do cadastro.",
          };
        }
        logoUrl = profile.logo_url || "";
        contactNumber = profile.contact_number || "";
        instagramProfile = profile.instagram_profile || "";
        userCredits = profile.credits !== undefined && profile.credits !== null ? profile.credits : 30;
        isPlanActive = profile.plan_active !== undefined && profile.plan_active !== null ? profile.plan_active : false;

        if (!data.primaryColor && profile.primary_color) {
          data.primaryColor = profile.primary_color;
        }
        if (!data.secondaryColor && profile.secondary_color) {
          data.secondaryColor = profile.secondary_color;
        }
      }
    }

    if (user && !isPlanActive) {
      return {
        success: false,
        results: [],
        error: "Seu plano está inativo. Ative seu plano para continuar gerando posts.",
      };
    }

    const totalRequiredCredits = data.products.length;
    if (userCredits < totalRequiredCredits) {
      return {
        success: false,
        results: [],
        error: `Você não possui créditos suficientes. Saldo necessário: ${totalRequiredCredits} créditos. Saldo atual: ${userCredits} créditos.`,
      };
    }

    const results: BatchGenerationResultItem[] = [];
    let successfulCount = 0;

    for (const prod of data.products) {
      try {
        const postData: PostGenerationData = {
          productImages: JSON.stringify([prod.productImage]),
          productName: prod.productName,
          description: prod.description || "",
          price: prod.price,
          primaryColor: data.primaryColor,
          secondaryColor: data.secondaryColor,
          cta: data.cta,
          templateId: data.templateId,
          hasHumanModel: data.hasHumanModel,
          humanModelGender: data.humanModelGender,
          dimension: data.dimension,
        };

        const postResult = await generatePost(postData, { logoUrl, contactNumber, instagramProfile });
        successfulCount++;
        results.push({
          id: prod.id,
          productName: prod.productName,
          imageUrl: postResult.imageUrl,
          revisedPrompt: postResult.revisedPrompt,
          success: true,
        });
      } catch (err: any) {
        console.error(`Erro ao gerar post para produto ${prod.productName}:`, err);
        results.push({
          id: prod.id,
          productName: prod.productName,
          success: false,
          error: err?.message || "Falha ao gerar post para este produto.",
        });
      }
    }

    const finalCredits = Math.max(0, userCredits - successfulCount);
    if (user && successfulCount > 0) {
      await supabase
        .from("profiles")
        .update({ credits: finalCredits })
        .eq("id", user.id);
    }

    return {
      success: true,
      results,
      updatedCredits: finalCredits,
    };
  } catch (error: any) {
    console.error("Erro na Server Action generateBatchPostsAction:", error);
    return {
      success: false,
      results: [],
      error: error.message || "Ocorreu um erro inesperado ao gerar os posts em lote.",
    };
  }
}

