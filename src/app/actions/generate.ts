"use server";

import { generatePost, validateApiKey, enhanceProductImage } from "@/services/openai";
import { PostGenerationData, GeneratedPostResponse } from "@/types";
import { TEMPLATES } from "@/lib/templates";
import { createClient } from "@/lib/supabase/server";

export interface ActionResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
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

    // Validate images count based on template category
    const template = TEMPLATES.find((t) => t.id === data.templateId);
    if (!template) {
      return { success: false, error: "O template selecionado é inválido." };
    }

    const category = template.category || "Produto";
    let min = 1;
    let max = 1;
    if (category === "Promoção") {
      max = 6;
    } else if (category === "Datas") {
      max = 3;
    }

    if (productImages.length < min || productImages.length > max) {
      return {
        success: false,
        error: `Número de imagens inválido para o template selecionado (${category}). Permitido de ${min} a ${max}.`,
      };
    }

    const showMultipleProducts = (category === "Promoção" || category === "Datas") && productImages.length > 1;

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
        if (!prod.description || prod.description.trim().length < 5) {
          return { success: false, error: "A descrição de cada produto deve ter pelo menos 5 caracteres." };
        }
      }
    } else {
      if (!data.productName || !data.productName.trim()) {
        return { success: false, error: "O nome do produto é obrigatório." };
      }
      if (!data.description || !data.description.trim()) {
        return { success: false, error: "A descrição do produto é obrigatória." };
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

    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (profile) {
          logoUrl = profile.logo_url || "";
          contactNumber = profile.contact_number || "";
          instagramProfile = profile.instagram_profile || "";
        }
      }
    } catch (err) {
      console.error("Erro ao obter dados de perfil para geração do post:", err);
    }

    // 3. Execute the post generation orchestration
    const result = await generatePost(data, { logoUrl, contactNumber, instagramProfile });

    return {
      success: true,
      data: result,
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

    const result = await enhanceProductImage(
      data.productImage,
      data.instructions,
      data.primaryColor,
      data.secondaryColor
    );

    return {
      success: true,
      data: result,
    };
  } catch (error: any) {
    console.error("Erro na Server Action enhanceImageAction:", error);
    return {
      success: false,
      error: error.message || "Ocorreu um erro inesperado ao melhorar a imagem.",
    };
  }
}
