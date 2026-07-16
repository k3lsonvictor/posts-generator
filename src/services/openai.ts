import OpenAI from "openai";
import { TEMPLATES, SYSTEM_PROMPT_TEMPLATE } from "@/lib/templates";
import { PostGenerationData, GeneratedPostResponse } from "@/types";

// Initialize OpenAI client lazily
let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "A chave OPENAI_API_KEY não foi encontrada nas variáveis de ambiente. Por favor, configure o arquivo .env.local."
    );
  }
  
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
}

/**
 * Validates if the API key is set and works.
 */
export async function validateApiKey(): Promise<boolean> {
  try {
    const openai = getOpenAIClient();
    // Perform a minimal, cheap model call to verify if the key is valid
    await openai.models.list();
    return true;
  } catch (error) {
    console.error("Erro na validação da API Key da OpenAI:", error);
    return false;
  }
}

/**
 * Uses GPT-4o-mini to analyze the product photo and generate a precise text description.
 * This is crucial because DALL-E 3 cannot take an image as direct input, but can
 * recreate it accurately if described in high detail.
 * 
 * @param base64Image The image represented as a base64 string (including data:image/... prefix)
 */
export async function describeProductImage(base64Image: string): Promise<string> {
  const openai = getOpenAIClient();

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Você é um especialista em visão computacional e fotografia de produtos. Analise a imagem fornecida e gere uma descrição física extremamente detalhada do produto principal. Foque em aspectos como: categoria do objeto, formato exato, cores exatas, texturas, rótulos, inscrições de texto visíveis, material e detalhes únicos do design. Esta descrição será usada para recriar o produto em um gerador de imagens por IA. Não inclua detalhes sobre o fundo original da foto, apenas o produto em si.",
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Descreva este produto com máximo de detalhes físicos e fidelidade visual para que ele possa ser recriado fielmente.",
            },
            {
              type: "image_url",
              image_url: {
                url: base64Image,
              },
            },
          ],
        },
      ],
      max_tokens: 300,
    });

    const description = response.choices[0]?.message?.content;
    if (!description) {
      throw new Error("Não foi possível gerar a descrição do produto a partir da imagem.");
    }

    return description.trim();
  } catch (error: any) {
    console.error("Erro ao analisar imagem com GPT-4o-mini:", error);
    throw new Error(`Falha na análise da imagem: ${error.message || error}`);
  }
}

/**
 * Generates the full detailed prompt for DALL-E 3 based on input fields and product description.
 */
export function generatePrompt(
  data: Omit<PostGenerationData, "productImage">,
  productDescription: string
): string {
  const template = TEMPLATES.find((t) => t.id === data.templateId) || TEMPLATES[0];

  let prompt = SYSTEM_PROMPT_TEMPLATE;
  prompt = prompt.replace("{{template_prompt}}", template.basePrompt);
  prompt = prompt.replace("{{product_name}}", data.productName);
  prompt = prompt.replace("{{description}}", data.description);
  prompt = prompt.replace("{{price}}", data.price);
  prompt = prompt.replace("{{cta}}", data.cta);
  prompt = prompt.replace("{{primary_color}}", data.primaryColor);
  prompt = prompt.replace("{{secondary_color}}", data.secondaryColor);
  prompt = prompt.replace("{{product_description}}", productDescription);

  return prompt;
}

/**
 * Generates the final image using DALL-E 3.
 */
export async function generateImage(prompt: string): Promise<string> {
  const openai = getOpenAIClient();

  try {
    const response = await openai.images.generate({
      model: "gpt-image-2", // Use gpt-image-2 since dall-e-3 is not available on this API key
      prompt: prompt,
      n: 1,
      size: "1024x1024",
      // Note: response_format and quality "standard" are not supported by gpt-image-2.
      // We omit quality to let the API default to its standard/auto behavior.
    });

    const b64Json = response.data?.[0]?.b64_json;
    const imageUrl = response.data?.[0]?.url;

    if (b64Json) {
      return `data:image/png;base64,${b64Json}`;
    }

    if (!imageUrl) {
      throw new Error("A API da OpenAI não retornou uma imagem.");
    }

    return imageUrl;
  } catch (error: any) {
    console.error("Erro ao gerar imagem:", error);
    throw new Error(`Falha na geração da imagem: ${error.message || error}`);
  }
}

/**
 * Main service orchestration function to generate the post in a single flow.
 */
export async function generatePost(data: PostGenerationData): Promise<GeneratedPostResponse> {
  try {
    // 1. Analyze the product image using Vision
    const productDescription = await describeProductImage(data.productImage);
    
    // 2. Build the final structured prompt for Image Generation
    const finalPrompt = generatePrompt(
      {
        productName: data.productName,
        description: data.description,
        price: data.price,
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        cta: data.cta,
        templateId: data.templateId,
      },
      productDescription
    );

    console.log("Prompt gerado para a geração da imagem:\n", finalPrompt);

    // 3. Generate the image
    const imageUrl = await generateImage(finalPrompt);

    return {
      imageUrl,
      revisedPrompt: finalPrompt,
    };
  } catch (error: any) {
    console.error("Erro no fluxo generatePost:", error);
    throw error;
  }
}
