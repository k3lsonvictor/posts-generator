"use server";

import { generatePost, validateApiKey } from "@/services/openai";
import { PostGenerationData, GeneratedPostResponse } from "@/types";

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
    if (!data.productImage) {
      return { success: false, error: "A imagem do produto é obrigatória." };
    }
    if (!data.productName.trim()) {
      return { success: false, error: "O nome do produto é obrigatório." };
    }
    if (!data.description.trim()) {
      return { success: false, error: "A descrição do produto é obrigatória." };
    }
    if (!data.price.trim()) {
      return { success: false, error: "O preço do produto é obrigatório." };
    }
    if (!data.cta.trim()) {
      return { success: false, error: "O CTA é obrigatório." };
    }
    if (!data.templateId) {
      return { success: false, error: "O template é obrigatório." };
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

    // 3. Execute the post generation orchestration
    const result = await generatePost(data);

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
