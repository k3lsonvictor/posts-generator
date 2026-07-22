import OpenAI, { toFile } from "openai";
import sharp from "sharp";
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
 * Generates the full detailed prompt for DALL-E 3 based on input fields and product description.
 */
export function generatePrompt(
  data: Omit<PostGenerationData, "productImages">,
  productDescription: string,
  profile?: { logoUrl?: string; contactNumber?: string; instagramProfile?: string }
): string {
  const template = TEMPLATES.find((t) => t.id === data.templateId) || TEMPLATES[0];

  let prompt = SYSTEM_PROMPT_TEMPLATE;
  prompt = prompt.replace("{{template_prompt}}", template.basePrompt);
  prompt = prompt.replace("{{product_name}}", data.productName);
  const descriptionText = data.description && data.description.trim()
    ? `Legenda e contexto comercial fornecidos pelo cliente: "${data.description.trim()}". Considere estas informações para compor o post e destacar os diferenciais do produto ou do estabelecimento.`
    : `Crie e inclua uma pequena descrição comercial curta, persuasiva e atraente perfeitamente adequada ao produto "${data.productName || "divulgado"}" e ao contexto da oferta.`;
  prompt = prompt.replace("{{description}}", descriptionText);
  const isWishPost = !data.price ||
    data.price.trim().toLowerCase() === "consulte" ||
    data.price.trim().toLowerCase().includes("desejo") ||
    data.price.trim().toLowerCase().includes("sem preço") ||
    data.price.trim().toLowerCase().includes("sem preco");

  const priceText = isWishPost
    ? "POST DE DESEJO (SEM PREÇO NUMÉRICO): NUNCA exiba nenhum valor numérico de preço (como R$ 0,00) nem badge/card de preço na imagem. Em vez do preço numérico, inclua uma chamada de desejo discreta, magnética e elegante como 'Peça o Seu', 'Edição Limitada', 'Consulte Disponibilidade' ou 'Peça pelo WhatsApp', ou mantenha o foco puramente no produto e no desejo visual."
    : data.price;

  prompt = prompt.replace("{{price}}", priceText);
  const ctaText = data.cta && data.cta.trim()
    ? data.cta.trim()
    : "Não fornecido (NÃO inclua nenhum botão de CTA, pílula ou texto de ação no post. Deixe a arte totalmente sem botão).";
  const primaryColorText = (data.primaryColor && data.primaryColor.trim() && data.primaryColor !== "undefined")
    ? data.primaryColor.trim()
    : "Não definida pelo usuário (ATUE COMO UM DIRETOR DE ARTE / DESIGNER SÊNIOR: escolha autonomamente uma paleta de cores altamente profissional, elegante e harmoniosa adequada ao produto, segmento e nicho comercial como um designer experiente faria).";

  const secondaryColorText = (data.secondaryColor && data.secondaryColor.trim() && data.secondaryColor !== "undefined")
    ? data.secondaryColor.trim()
    : "Não definida (escolha uma cor de acento complementar de alto contraste).";

  prompt = prompt.replace("{{primary_color}}", primaryColorText);
  prompt = prompt.replace("{{secondary_color}}", secondaryColorText);
  prompt = prompt.replace("{{product_description}}", productDescription);
  const contactText = (profile?.contactNumber && profile.contactNumber.trim() && profile.contactNumber !== "Não fornecido")
    ? `Inclua o número de telefone de contato '${profile.contactNumber.trim()}' no post.`
    : "NÃO inclua nenhum número de telefone ou WhatsApp na imagem do post, pois o usuário não possui telefone de contato cadastrado.";

  const instagramText = (profile?.instagramProfile && profile.instagramProfile.trim() && profile.instagramProfile !== "Não fornecido")
    ? `Inclua o perfil do Instagram '${profile.instagramProfile.trim()}' no post.`
    : "NÃO inclua nenhum perfil ou arroba do Instagram na imagem do post, pois o usuário não possui Instagram cadastrado. Deixe a arte totalmente sem arroba ou ícone do Instagram.";

  prompt = prompt.replace("{{logo_url}}", profile?.logoUrl || "Não fornecido (crie uma marca nominativa minimalista)");
  prompt = prompt.replace("{{contact_number}}", contactText);
  prompt = prompt.replace("{{instagram_profile}}", instagramText);

  let humanModelPrompt = "";
  if (data.hasHumanModel) {
    // Definimos o genero do modelo virtual para compor com o produto
    let genderStr = "feminino (mulher adulta)";
    if (data.humanModelGender === "man") {
      genderStr = "masculino (homem adulto)";
    } else if (data.humanModelGender === "kids" || data.humanModelGender === "child") {
      genderStr = "infantil (criança / modelo infantil)";
    } else {
      genderStr = "feminino (mulher adulta)";
    }

    humanModelPrompt = `
• EXIGÊNCIA OBRIGATÓRIA DE MODELO: A imagem gerada DEVE OBRIGATORIAMENTE conter um modelo humano ${genderStr} VESTINDO e apresentando a peça de roupa / produto principal na composição.

• Se a imagem de entrada mostrar a roupa em um manequim, cabide, mesa ou produto isolado, VOCÊ DEVE SUBSTITTUIR essa apresentação e colocar a peça de roupa VESTIDA por um(a) modelo humano(a) real ${genderStr}. Preserve fielmente o design da roupa, incluindo cores, estampas, tecidos, modelagem e todos os detalhes originais. NUNCA gere a imagem final com o produto isolado ou em manequim quando esta regra estiver ativa.

• O(A) modelo deve estar vestindo a peça de forma natural, realista e elegante, como em um ensaio fotográfico profissional para catálogo de moda ou redes sociais.

• Garanta que o produto principal continue em destaque absoluto e não seja modificado, ocultado ou obstruído.
`;
  } else {
    humanModelPrompt = "Não adicione nenhum modelo humano (pessoas, homens ou mulheres) na imagem. O foco visual deve ser puramente no produto.";
  }
  prompt = prompt.replace("{{human_model_prompt}}", humanModelPrompt);
  let formatStr = "Formato quadrado 1080x1080.";
  if (data.dimension === "3:4") {
    formatStr = "Proporção do design final: Retrato 3:4 (Feed do Instagram, 1080x1440). Como o tamanho de saída da imagem será cortado nas laterais para se ajustar ao formato 3:4, você DEVE concentrar e alinhar todos os elementos importantes do design (textos de títulos, slogans, preços, ofertas, produto e botão de CTA) estritamente no centro horizontal da imagem. Deixe margens laterais esquerda e direita generosas e vazias (pelo menos 15% de cada lateral limpa, contendo apenas a cor de fundo sólida). Evite posicionar elementos importantes muito próximos das bordas superior e inferior, deixando uma margem de segurança de pelo menos 10% livre.";
  } else if (data.dimension === "9:16") {
    formatStr = "Proporção do design final: Stories/Vertical 9:16 (Stories do Instagram, 1080x1920). IMPORTANTE: Como a imagem original de saída é quadrada e será cortada nas laterais esquerda e direita para se ajustar ao formato vertical de Stories (9:16), e também para evitar que os elementos fiquem sob a interface nativa do Instagram (cabeçalho de usuário no topo e campo de mensagens no rodapé), você DEVE obrigatoriamente: 1) Agrupar e centralizar TODOS os elementos informativos (textos de títulos, slogans, preços, ofertas, produtos e botão de CTA) estritamente na faixa vertical central da imagem. Deixe margens vazias gigantes nas laterais esquerda e direita (pelo menos 25% de largura livre em cada lateral, contendo apenas o fundo sólido). 2) Manter margens de segurança verticais generosas no topo e no rodapé (deixando pelo menos 15% de altura vazia no topo e no rodapé). NENHUM texto, produto, CTA ou preço deve se aproximar das bordas superior, inferior, esquerda ou direita. Tudo deve estar concentrado em uma 'ilha central vertical' segura para que nada seja cortado ou coberto pelas interfaces dos Stories.";
  }
  prompt = prompt.replace("• Formato quadrado 1080x1080.", `• ${formatStr}`);

  let postTypePrompt = "";
  if (data.postType === "combo") {
    postTypePrompt = "\n\nFORMATO E OBJETIVO DO POST: Combo / Kit de Produtos.\n- Apresente os itens dispostos de forma composta/agrupada em conjunto, sugerindo um kit promocional completo e harmonioso.";
  } else if (data.postType === "promocao") {
    postTypePrompt = "\n\nFORMATO E OBJETIVO DO POST: Promoção / Oferta Imperdível.\n- Destaque bem grande e visível um selo ou faixa de 'OFERTA IMPERDÍVEL', 'PROMOÇÃO' ou 'DESCONTO ESPECIAL' de alto impacto.";
  } else if (data.postType === "encarte") {
    postTypePrompt = "\n\nFORMATO E OBJETIVO DO POST: Encarte / Tabela de Ofertas.\n- Estilo encarte publicitário com visual comercial limpo e estruturado para apresentação de ofertas.";
  } else if (data.postType === "produto") {
    postTypePrompt = "\n\nFORMATO E OBJETIVO DO POST: Destaque para Produto Único.\n- FOCO ABSOLUTO no produto principal com composição e iluminação publicitária de alto impacto.";
  }

  prompt += postTypePrompt;

  return prompt;
}

/**
 * Edits the product image to integrate it into the post template using gpt-image-2.
 */
export async function editImage(
  prompt: string,
  base64Image: string,
  quality: "low" | "medium" | "high" = "medium"
): Promise<string> {
  const openai = getOpenAIClient();

  try {
    // Extract mimetype and base64 content
    const match = base64Image.match(/^data:image\/([a-zA-Z0-9-.+]+);base64,(.+)$/);
    if (!match) {
      throw new Error("Formato de imagem base64 inválido.");
    }
    const type = match[1]; // e.g. png, jpeg, webp
    const base64Data = match[2];
    const buffer = Buffer.from(base64Data, "base64");

    // Create uploadable file object
    const file = await toFile(buffer, `product.${type}`, {
      type: `image/${type}`,
    });

    console.log(`[editImage] Solicitando geração de imagem com qualidade: "${quality}"`);

    const response = await openai.images.edit({
      model: "gpt-image-2",
      image: file,
      prompt: prompt,
      n: 1,
      size: "1024x1024",
      quality: quality,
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
  } catch (error) {
    console.error("Erro ao editar imagem:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Falha na geração da imagem por edição: ${errorMessage}`);
  }
}

/**
 * Helper to download an image from URL or parse base64 into Buffer.
 */
async function getImageBuffer(input: string): Promise<Buffer | null> {
  try {
    if (input.startsWith("data:image/")) {
      const match = input.match(/^data:image\/[a-zA-Z0-9-.+]+;base64,(.+)$/);
      if (match && match[2]) {
        return Buffer.from(match[2], "base64");
      }
    }
    if (input.startsWith("http://") || input.startsWith("https://")) {
      const resp = await fetch(input);
      if (resp.ok) {
        const arrayBuf = await resp.arrayBuffer();
        return Buffer.from(arrayBuf);
      }
    }
  } catch (err: any) {
    console.warn(`[getImageBuffer] Falha ao carregar imagem (${input.slice(0, 40)}...):`, err.message || err);
  }
  return null;
}

/**
 * Combines product image and logo image into a single composite image Buffer for gpt-image-2 editing.
 */
export async function combineProductAndLogo(
  productImageBase64: string,
  logoUrl?: string | null
): Promise<string> {
  if (!logoUrl || !logoUrl.trim() || logoUrl === "Não fornecido") {
    return productImageBase64;
  }

  try {
    console.log(`[combineProductAndLogo] Baixando e preparando logotipo da marca (${logoUrl.slice(0, 50)}...)...`);
    const logoBuffer = await getImageBuffer(logoUrl.trim());
    if (!logoBuffer) {
      console.warn(`[combineProductAndLogo] Não foi possível carregar o logotipo. Prosseguindo com a foto do produto.`);
      return productImageBase64;
    }

    const productBuffer = await getImageBuffer(productImageBase64);
    if (!productBuffer) {
      return productImageBase64;
    }

    // Redimensiona o produto para 1024x1024
    const baseCanvas = await sharp(productBuffer)
      .resize(1024, 1024, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 1 } })
      .toBuffer();

    // Redimensiona o logotipo mantendo a proporção (máx 260px de largura e 150px de altura)
    const resizedLogo = await sharp(logoBuffer)
      .resize(260, 150, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .toBuffer();

    // Posiciona o logotipo no topo superior esquerdo com margem de 32px
    const compositeBuffer = await sharp(baseCanvas)
      .composite([
        {
          input: resizedLogo,
          top: 32,
          left: 32,
        },
      ])
      .png()
      .toBuffer();

    console.log(`[combineProductAndLogo] Foto do produto e logotipo combinados com SUCESSO em uma única imagem para a IA!`);
    return `data:image/png;base64,${compositeBuffer.toString("base64")}`;
  } catch (err: any) {
    console.error(`[combineProductAndLogo] Erro ao combinar produto e logotipo:`, err.message || err);
    return productImageBase64;
  }
}

/**
 * Main service orchestration function to generate the post in a single flow.
 */
export async function generatePost(
  data: PostGenerationData,
  profile?: { logoUrl?: string; contactNumber?: string; instagramProfile?: string }
): Promise<GeneratedPostResponse> {
  try {
    const startTime = Date.now();
    let images: string[] = [];
    try {
      images = JSON.parse(data.productImages);
    } catch (e) {
      throw new Error("Formato de imagens inválido.");
    }

    let productDesc = images.length > 1
      ? "Use os produtos das imagens enviadas como os produtos principais na composição."
      : "Use o produto da imagem enviada (image) como o produto principal.";

    if (data.products && data.products.length > 0) {
      productDesc += "\n\nLista detalhada de cada produto a ser incluído no post:\n" +
        data.products.map((p, idx) => {
          const descStr = p.description && p.description.trim()
            ? p.description
            : `Crie e inclua uma pequena descrição comercial curta, persuasiva e atraente para o produto "${p.name}".`;
          return `Produto #${idx + 1}:
- Nome: ${p.name}
- Preço: ${p.price}
- Descrição da Oferta: ${descStr}`;
        }).join("\n\n");
    }

    // 1. Build the final structured prompt for Image Generation
    const finalPrompt = generatePrompt(
      {
        productName: data.productName,
        description: data.description,
        price: data.price,
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        cta: data.cta,
        templateId: data.templateId,
        hasHumanModel: data.hasHumanModel,
        humanModelGender: data.humanModelGender,
        dimension: data.dimension,
      },
      productDesc,
      profile
    );

    // Determina a qualidade com base na categoria do template:
    // - "medium" APENAS para Moda
    // - "low" para Comida, Embalagem, Varejo e demais categorias
    const template = TEMPLATES.find((t) => t.id === data.templateId);
    const category = (template?.category || "").toLowerCase();
    const isFashion = category.includes("moda") || data.templateId.includes("fashion") || data.templateId.includes("streetwear");
    const quality: "low" | "medium" | "medium" = isFashion ? "medium" : "medium";

    console.log(`[generatePost] Categoria do Template: "${template?.category || "Geral"}" -> Qualidade enviada à API: "${quality}"`);
    console.log("Prompt gerado para a edição da imagem:\n", finalPrompt);

    // Base64 de imagem canvas neutra de fallback caso nenhuma foto de produto tenha sido enviada
    const DEFAULT_CANVAS_BASE64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    let targetImage = images && images.length > 0 && images[0] ? images[0] : DEFAULT_CANVAS_BASE64;

    const logoUrl = profile?.logoUrl || data.logoUrl;
    if (logoUrl && logoUrl.trim() && logoUrl !== "Não fornecido") {
      targetImage = await combineProductAndLogo(targetImage, logoUrl);
    }

    // 2. Generate the image strictly using editImage with model "gpt-image-2"
    console.log(`[generatePost] Gerando imagem do post usando gpt-image-2...`);
    const imageUrl = await editImage(finalPrompt, targetImage, quality);

    const elapsed = (Date.now() - startTime) / 1000;
    const tokenUsage = {
      promptCharacters: finalPrompt.length,
      estimatedPromptTokens: Math.ceil(finalPrompt.length / 4),
      imagesCount: 1,
      estimatedCostUsd: 0.04,
      elapsedTimeSeconds: Number(elapsed.toFixed(2)),
    };

    console.log("=========================================");
    console.log("📊 LOG DE CONSUMO DE TOKENS (ESTIMADO)");
    console.log(`- Caracteres do Prompt: ${tokenUsage.promptCharacters}`);
    console.log(`- Tokens de Prompt Estimados: ${tokenUsage.estimatedPromptTokens} tokens`);
    console.log(`- Quantidade de Imagens: ${tokenUsage.imagesCount}`);
    console.log(`- Custo Estimado: $${tokenUsage.estimatedCostUsd} USD`);
    console.log(`- Tempo de Geração: ${tokenUsage.elapsedTimeSeconds}s`);
    console.log("=========================================");

    return {
      imageUrl,
      revisedPrompt: finalPrompt,
      tokenUsage,
    };
  } catch (error) {
    console.error("Erro no fluxo generatePost:", error);
    throw error;
  }
}

/**
 * Service orchestration function to enhance a product image.
 */
export async function enhanceProductImage(
  base64Image: string,
  instructions?: string,
  primaryColor?: string,
  secondaryColor?: string
): Promise<GeneratedPostResponse> {
  try {
    const startTime = Date.now();
    let prompt = `Edite esta fotografia como um fotógrafo especializado em marketing para negócios locais.

IMPORTANTE:
A imagem deve permanecer exatamente a mesma. Não altere produtos, pessoas, móveis, decoração, fachada, alimentos, roupas, logotipos, textos ou qualquer outro elemento.

Apenas melhore a qualidade da fotografia através de:

- iluminação mais agradável;
- aparência mais aconchegante;
- temperatura de cor levemente quente;
- contraste equilibrado;
- exposição correta;
- sombras suaves;
- maior sensação de profundidade;
- cores mais vivas, porém naturais;
- nitidez moderada;
- redução de ruído;
- aparência profissional.

O resultado deve transmitir limpeza, conforto, confiança e profissionalismo, como uma foto produzida por um fotógrafo comercial, sem que seja perceptível qualquer intervenção de IA.

Preservar integralmente:
- composição;
- enquadramento;
- perspectiva;
- identidade visual;
- cores reais dos produtos;
- todos os textos, logotipos e marcas.

É proibido inventar, remover, substituir ou modificar qualquer elemento da fotografia.`;

    if (primaryColor || secondaryColor) {
      prompt += `\n\nAlinhe as cores de fundo e iluminação secundária com a identidade visual da marca utilizando as seguintes cores de referência:
- Cor Principal: ${primaryColor || "N/A"}
- Cor Secundária: ${secondaryColor || "N/A"}`;
    }

    if (instructions && instructions.trim()) {
      prompt += `\n\nInstruções específicas de melhoria fornecidas pelo usuário:\n${instructions}`;
    }

    console.log("Prompt gerado para a melhoria de imagem:\n", prompt);

    const imageUrl = await editImage(prompt, base64Image);

    const elapsed = (Date.now() - startTime) / 1000;
    const tokenUsage = {
      promptCharacters: prompt.length,
      estimatedPromptTokens: Math.ceil(prompt.length / 4),
      imagesCount: 1,
      estimatedCostUsd: 0.04,
      elapsedTimeSeconds: Number(elapsed.toFixed(2)),
    };

    console.log("=========================================");
    console.log("📊 LOG DE CONSUMO DE TOKENS (ESTIMADO)");
    console.log(`- Caracteres do Prompt: ${tokenUsage.promptCharacters}`);
    console.log(`- Tokens de Prompt Estimados: ${tokenUsage.estimatedPromptTokens} tokens`);
    console.log(`- Quantidade de Imagens: ${tokenUsage.imagesCount}`);
    console.log(`- Custo Estimado: $${tokenUsage.estimatedCostUsd} USD`);
    console.log(`- Tempo de Geração: ${tokenUsage.elapsedTimeSeconds}s`);
    console.log("=========================================");

    return {
      imageUrl,
      revisedPrompt: prompt,
      tokenUsage,
    };
  } catch (error) {
    console.error("Erro no fluxo enhanceProductImage:", error);
    throw error;
  }
}

/**
 * Service orchestration function to remove the background of a product image while keeping the product 100% identical.
 */
export async function removeProductBackground(
  base64Image: string
): Promise<GeneratedPostResponse> {
  try {
    const startTime = Date.now();
    const prompt = `Isole completamente o produto desta imagem sobre um fundo plano, limpo e uniforme de cor verde fluorescente Chroma Key pura (Hex: #00FF00 / RGB: 0, 255, 0).

REGRAS RÍGIDAS DE PRESERVAÇÃO INTEGRAL DO PRODUTO:
- O produto principal deve permanecer 100% EXATAMENTE IGUAL ao original em todos os seus detalhes.
- NUNCA altere, substitua, modifique, corte ou deforme o produto, sua embalagem, formato, logotipo, marcas, rótulos, texto, cores reais, textura, iluminação original ou proporções.
- Preserve fielmente o enquadramento, perspectiva e aparência original do produto.
- Preencha TODO o fundo atrás do produto com uma superfície totalmente plana, lisa e uniforme na cor verde puro #00FF00, sem gradientes, sem sombras complexas do ambiente, sem objetos secundários e sem texturas.
- O resultado deve ser o produto perfeitamente isolado sobre a cor verde pura #00FF00.`;

    console.log("Prompt gerado para remoção de fundo:\n", prompt);

    const imageUrl = await editImage(prompt, base64Image);

    const elapsed = (Date.now() - startTime) / 1000;
    const tokenUsage = {
      promptCharacters: prompt.length,
      estimatedPromptTokens: Math.ceil(prompt.length / 4),
      imagesCount: 1,
      estimatedCostUsd: 0.04,
      elapsedTimeSeconds: Number(elapsed.toFixed(2)),
    };

    console.log("=========================================");
    console.log("📊 LOG DE CONSUMO DE TOKENS (ESTIMADO)");
    console.log(`- Caracteres do Prompt: ${tokenUsage.promptCharacters}`);
    console.log(`- Tokens de Prompt Estimados: ${tokenUsage.estimatedPromptTokens} tokens`);
    console.log(`- Quantidade de Imagens: ${tokenUsage.imagesCount}`);
    console.log(`- Custo Estimado: $${tokenUsage.estimatedCostUsd} USD`);
    console.log(`- Tempo de Geração: ${tokenUsage.elapsedTimeSeconds}s`);
    console.log("=========================================");

    return {
      imageUrl,
      revisedPrompt: prompt,
      tokenUsage,
    };
  } catch (error) {
    console.error("Erro no fluxo removeProductBackground:", error);
    throw error;
  }
}
