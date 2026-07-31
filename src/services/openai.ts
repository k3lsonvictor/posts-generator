import OpenAI, { toFile } from "openai";
import crypto from "node:crypto";
import { TEMPLATES, SYSTEM_PROMPT_TEMPLATE } from "@/lib/templates";
import { PostGenerationData, GeneratedPostResponse } from "@/types";

// Initialize OpenAI client lazily
let openaiClient: OpenAI | null = null;

export function imageFingerprint(image: string): string {
  return crypto.createHash("sha256").update(image).digest("hex").slice(0, 16);
}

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
  profile?: { logoUrl?: string; contactNumber?: string; instagramProfile?: string; niche?: string }
): string {
  const template = TEMPLATES.find((t) => t.id === data.templateId) || TEMPLATES[0];

  let prompt = SYSTEM_PROMPT_TEMPLATE;
  let basePrompt = template.basePrompt;

  if (data.templateId === "daily-story-good-morning" && profile?.niche) {
    let nicheBg = "";
    const lower = profile.niche.toLowerCase();
    if (lower.includes("moda") || lower.includes("roupa") || lower.includes("vestuário") || lower.includes("fashion")) {
      nicheBg = "arara de roupas de madeira elegante com peças selecionadas (cabides finos, tons neutros, linho, algodão), espelho de corpo inteiro em moldura fina e iluminação suave de manhã com plantas discretas ao fundo, transmitindo o ambiente de uma boutique de moda moderna.";
    } else if (lower.includes("varejo") || lower.includes("loja geral") || lower.includes("produtos")) {
      nicheBg = "balcão de atendimento de loja física limpo e moderno, prateleiras organizadas de forma minimalista ao fundo com produtos bem expostos, decoração aconchegante com plantas e luz do sol entrando pela janela, transmitindo um dia de atendimento começando.";
    } else if (lower.includes("comida") || lower.includes("gastronomia") || lower.includes("café") || lower.includes("confeitaria") || lower.includes("padaria")) {
      nicheBg = "uma xícara de café quente com latte art em cima de uma mesa de madeira clara, ao lado de um croissant fresco dourado ou bolo artesanal, com fundo levemente desfocado de uma cafeteria charmosa e aconchegante iluminada pelo sol da manhã.";
    } else if (lower.includes("beleza") || lower.includes("estética") || lower.includes("salão") || lower.includes("cosmético")) {
      nicheBg = "ambiente de estúdio de beleza ou clínica de estética extremamente limpo e clean, com toalhas brancas dobradas, frasco de cosmético minimalista em bandeja de pedra natural com uma flor delicada e luz natural suave transmitindo bem-estar, relaxamento e autocuidado.";
    } else if (lower.includes("saude") || lower.includes("academia") || lower.includes("fitness") || lower.includes("treino")) {
      nicheBg = "garrafa de água moderna, toalha de treino dobrada e par de tênis limpos organizados sobre piso emborrachado ou tatame, com fundo desfocado de um estúdio fitness ou academia bem iluminada com luz natural matinal.";
    } else if (lower.includes("serviço") || lower.includes("profissional") || lower.includes("escritório") || lower.includes("advogado") || lower.includes("consultoria")) {
      nicheBg = "notebook moderno fechado ou aberto de lado em uma mesa de trabalho organizada, bloco de notas de couro com caneta elegante, xícara de café discreta e iluminação de escritório clean e moderno com luz do sol matinal nascendo pela janela.";
    }

    if (nicheBg) {
      const defaultExample = "ex: uma xícara de café quente em uma mesa de madeira clara, balcão de loja organizado com luz do sol entrando, ou ambiente de trabalho agradável";
      basePrompt = basePrompt.replace(defaultExample, nicheBg);
    }
  }

  if (data.hasHumanModel) {
    let genderStr = "feminino (mulher adulta real em carne e osso com rosto e pele humana real)";
    if (data.humanModelGender === "man") {
      genderStr = "masculino (homem adulto real em carne e osso com rosto e pele humana real)";
    } else if (data.humanModelGender === "kids" || data.humanModelGender === "child") {
      genderStr = "infantil (criança / modelo infantil real em carne e osso com rosto e pele humana real)";
    }

    const supremeMannequinOverride = `
================================================================================
ORDEM DE PRIORIDADE MÁXIMA DE EDIÇÃO: RE-IMAGINAR ROUPA EM MODELO HUMANA IA REAL
================================================================================
1. A imagem de entrada (image) mostra a peça de roupa exibida em um MANEQUIM DE LOJA DE PLÁSTICO/FIBRA OU BUSTO SEM ROSTO.
2. É ESTRITAMENTE PROIBIDO MANTER O MANEQUIM DE PLÁSTICO OU MANEQUIM SEM ROSTO NA ARTE FINAL!
3. VOCÊ DEVE OBRIGATORIAMENTE ELIMINAR E SUBSTITUIR O MANEQUIM DE PLÁSTICO DA FOTO!
4. CRIE UMA ARTE DE CATALOGO DE MODA COM UM(A) MODELO HUMANO(A) REAL DE IA ${genderStr} VESTINDO EXATAMENTE A MESMA PEÇA DE ROUPA DA FOTO DE ENTRADA.
5. A modelo deve ter feições humanas reais (rosto bonito completo com olhos, boca, tom de pele humano natural e cabelos reais).
6. Transfira com máxima fidelidade o corte, cor, estampa e tecido da roupa do manequim para o corpo da modelo humana real de IA.
================================================================================

`;
    prompt = supremeMannequinOverride + prompt;
  }

  prompt = prompt.replace("{{template_prompt}}", basePrompt);
  prompt = prompt.replace("{{product_name}}", data.productName);
  const descriptionText = data.description && data.description.trim()
    ? `Legenda e contexto comercial fornecidos pelo cliente: "${data.description.trim()}". Considere estas informações para compor o post e destacar os diferenciais do produto ou do estabelecimento.`
    : `Crie e inclua uma pequena descrição comercial curta, persuasiva e atraente perfeitamente adequada ao produto "${data.productName || "divulgado"}" e ao contexto da oferta.`;
  prompt = prompt.replace("{{description}}", descriptionText);
  const isWishPost = data.isWishPost || !data.price ||
    data.price.trim().toLowerCase() === "consulte" ||
    data.price.trim().toLowerCase().includes("desejo") ||
    data.price.trim().toLowerCase().includes("sem preço") ||
    data.price.trim().toLowerCase().includes("sem preco");

  const priceText = isWishPost
    ? "POST DE DESEJO (SEM PREÇO NUMÉRICO): NUNCA exiba nenhum valor numérico de preço (como R$ 0,00) nem badge/card de preço na imagem. Em vez do preço numérico, inclua uma chamada de desejo discreta, magnética e elegante como 'Peça o Seu', 'Edição Limitada', 'Consulte Disponibilidade' ou 'Peça pelo WhatsApp', ou mantenha o foco puramente no produto e no desejo visual."
    : (data.price || "");

  prompt = prompt.replace("{{price}}", priceText);
  const ctaText = (data.cta && data.cta.trim() && data.cta.trim() !== "{{cta}}")
    ? data.cta.trim()
    : "Não fornecido (NÃO inclua nenhum botão de CTA, pílula, badge ou texto de ação no post. Deixe a arte 100% sem botão).";
  prompt = prompt.replace(/\{\{cta\}\}/g, ctaText);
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
      genderStr = "masculino (homem adulto real)";
    } else if (data.humanModelGender === "kids" || data.humanModelGender === "child") {
      genderStr = "infantil (criança / modelo infantil real)";
    } else {
      genderStr = "feminino (mulher adulta real)";
    }

    humanModelPrompt = `
• EXIGÊNCIA OBRIGATÓRIA DE MODELO HUMANO REAL: A imagem gerada DEVE OBRIGATORIAMENTE conter um(a) modelo humano(a) real ${genderStr} VESTINDO e apresentando a peça de roupa principal na composição.

• REGRA CRÍTICA DE SUBSTITUIÇÃO DE MANEQUIM POR MODELO REAL: Se a imagem de entrada mostrar a peça de roupa vestida em um MANEQUIM (manequim de plástico, busto de loja, manequim sem rosto, gesso, cabide ou expositor), VOCÊ DEVE OBRIGATORIAMENTE REMOVER E SUBSTITUIR O MANEQUIM! Transfira e adapte a peça de roupa para ser VESTIDA POR UM(A) MODELO HUMANO(A) REAL ${genderStr} (com pele humana realista, feições faciais reais, cabelos naturais e pose de ensaio fotográfico de catálogo). NUNCA mantenha o manequim de plástico ou boneco de loja na imagem gerada.

• O(A) modelo deve estar vestindo a peça de forma natural, realista e elegante, como em um ensaio fotográfico profissional para catálogo de moda. Preserve fielmente o design da roupa, incluindo cores, estampas, tecidos, modelagem e detalhes originais.
`;
  } else {
    humanModelPrompt = `
• PRESERVAÇÃO DA FOTO ORIGINAL: trate a foto enviada pelo cliente como imutável. Não recrie, substitua, redesenhe, altere, deforme ou recorte o produto, pessoas, embalagem, rótulos, logotipos, cores, textura, proporções, enquadramento ou qualquer detalhe da imagem.
• Use a fotografia original como está e crie apenas o layout gráfico ao redor dela. Não adicione modelo humano.`;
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
    let buffer: Buffer;
    let type = "png";

    if (base64Image.startsWith("http")) {
      const res = await fetch(base64Image);
      if (!res.ok) throw new Error(`Falha ao baixar imagem de referência da URL: ${res.statusText}`);
      const arrayBuffer = await res.arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
      const contentType = res.headers.get("content-type") || "image/png";
      type = contentType.split("/")[1] || "png";
    } else {
      // Extract mimetype and base64 content
      const match = base64Image.match(/^data:image\/([a-zA-Z0-9-.+]+);base64,(.+)$/);
      if (!match) {
        throw new Error("Formato de imagem inválido. Deve ser base64 ou URL HTTP.");
      }
      type = match[1]; // e.g. png, jpeg, webp
      const base64Data = match[2];
      buffer = Buffer.from(base64Data, "base64");
    }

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
 * Main service orchestration function to generate the post in a single flow.
 */
export async function generatePost(
  data: PostGenerationData,
  profile?: { logoUrl?: string; contactNumber?: string; instagramProfile?: string; niche?: string }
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

    if (!data.hasHumanModel) {
      productDesc += "\n\nPRESERVAÇÃO ABSOLUTA DA FOTO: a fotografia enviada é a fonte de verdade e deve permanecer visivelmente a mesma. Não recrie, substitua, redesenhe, modifique, deforme ou corte o produto, as pessoas, a embalagem, rótulos, logotipos, textos, cores, textura, proporções, enquadramento ou qualquer outro elemento da foto. Crie somente o layout publicitário ao redor da foto original.";
    }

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
    const targetImage = images && images.length > 0 && images[0] ? images[0] : DEFAULT_CANVAS_BASE64;
    const inputImageFingerprints = images.map(imageFingerprint);

    console.log(`[generatePost] 📦 RECEBIDAS ${images.length} IMAGENS NO PAYLOAD DO gerador-posts-ia!`);
    console.log(`[generatePost] Impressões das fotos recebidas: ${inputImageFingerprints.join(", ") || "nenhuma"}`);
    images.forEach((img, idx) => {
        const preview = img.length > 50 ? img.substring(0, 50) + `... [Total de ${img.length} caracteres]` : img;
        console.log(`  -> gerador-posts-ia Imagem ${idx + 1}: ${preview}`);
    });
    console.log(`⚠️ ATENÇÃO: A API da OpenAI (gpt-image-2) NÃO suporta múltiplas imagens!`);
    console.log(`⚠️ O gerador-posts-ia está enviando APENAS a Imagem 1 (targetImage) para a OpenAI! A Imagem 2 foi descartada pelo código!`);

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
 * Generates a post using the Free Creation option.
 */
/**
 * Extract the main product keyword in English from the user's prompt using GPT-4o-mini.
 */
async function extractProductKeyword(prompt: string): Promise<string> {
  try {
    const openai = getOpenAIClient();
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "Você é um assistente que extrai o termo principal de pesquisa em inglês (1 ou 2 palavras) para buscar fotos de estoque gratuitas no Unsplash com base na solicitação de um post do usuário. Retorne APENAS o termo de pesquisa em inglês, sem pontuação ou comentários. Exemplo: 'Crie uma promoção de hambúrguer gourmet' -> 'gourmet burger'."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 10,
      temperature: 0,
    });
    return response.choices[0]?.message?.content?.trim() || "product";
  } catch (error) {
    console.error("Erro ao extrair palavra-chave do produto:", error);
    return "product";
  }
}

/**
 * Searches Unsplash for a free stock photo URL based on a keyword.
 */
async function fetchFreeStockImageUrl(keyword: string): Promise<string | null> {
  try {
    const response = await fetch(`https://unsplash.com/s/photos/${encodeURIComponent(keyword)}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
      }
    });
    if (!response.ok) return null;
    const html = await response.text();
    const matches = html.match(/https:\/\/images\.unsplash\.com\/photo-[a-zA-Z0-9\-_]+(\?[a-zA-Z0-9\-_=&]+)?/g);
    if (matches && matches.length > 0) {
      const baseUrl = matches[0].split("?")[0];
      return `${baseUrl}?auto=format&fit=crop&w=800&q=80`;
    }
  } catch (error) {
    console.error("Erro ao buscar imagem no Unsplash:", error);
  }
  return null;
}

/**
 * Generates a post using the Free Creation option.
 */
export async function generateFreePost(
  data: {
    prompt: string;
    productImage?: string;
    primaryColor?: string;
    secondaryColor?: string;
    dimension: "1:1" | "3:4" | "9:16";
  },
  profile?: { logoUrl?: string; contactNumber?: string; instagramProfile?: string; niche?: string }
): Promise<GeneratedPostResponse> {
  try {
    const startTime = Date.now();
    const DEFAULT_CANVAS_BASE64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    let targetImage = data.productImage || DEFAULT_CANVAS_BASE64;
    let stockImagePromptNote = "";

    if (!data.productImage) {
      console.log(`[generateFreePost] Nenhuma imagem enviada pelo usuário. Buscando imagem real do produto para: "${data.prompt}"`);
      const keyword = await extractProductKeyword(data.prompt);
      console.log(`[generateFreePost] Palavra-chave do Unsplash: "${keyword}"`);
      const stockImageUrl = await fetchFreeStockImageUrl(keyword);
      if (stockImageUrl) {
        console.log(`[generateFreePost] Usando imagem real de stock: ${stockImageUrl}`);
        targetImage = stockImageUrl;
        stockImagePromptNote = `
### IMAGEM REAL DO PRODUTO FORNECIDA:
- A imagem de entrada (image) contém uma fotografia real do produto obtida do banco de imagens (busca: "${keyword}").
- VOCÊ DEVE OBRIGATORIAMENTE PRESERVAR O PRODUTO REAL DA FOTO (ex: o hambúrguer, prato ou peça de roupa real). Não crie um produto genérico ou ilustrado do zero. Integre este produto real da foto de forma natural e harmônica no layout do post, fazendo apenas a ambientação e a diagramação comercial ao redor dele.
`;
      }
    }

    const basePrompt = `
Você é um Diretor de Arte e Copywriter Publicitário Sênior. Sua tarefa é criar um post profissional e de alto padrão a partir da solicitação livre do usuário.

### Solicitação do Usuário:
"${data.prompt}"
${stockImagePromptNote}

### DIRETRIZES CRÍTICAS DE SEGURANÇA E CONTEÚDO (INFORMAÇÕES PROIBIDAS):
- NUNCA invente ou adicione informações importantes/específicas de negócios que o usuário NÃO informou explicitamente na solicitação!
- É ESTRITAMENTE PROIBIDO inventar/adicionar:
  * Horários de funcionamento/atendimento (ex: "Das 18h às 23h").
  * Porcentagens ou valores específicos de desconto (ex: "50% de desconto", "Compre 1 Leve 2"), a menos que o usuário tenha explicitamente solicitado isso.
  * Localização física, endereço ou cidade (ex: "Av. Paulista, 1000", "Entregamos em toda a cidade").
  * Preços numéricos específicos (ex: "Por apenas R$ 29,90"), a menos que o usuário tenha informado.
  * Telefones ou sites fictícios (use apenas o telefone real do perfil se fornecido e autorizado).
  * **Ingredientes, Acompanhamentos ou Receitas de Pratos/Produtos**: NUNCA invente ou liste o que vem no prato ou a composição física do produto (ex: se o usuário pedir "Arrumadinho Completo" ou "Hambúrguer", é terminantemente proibido inventar e escrever na arte uma lista de ingredientes como "feijão verde, carne de sol, farofa, vinagrete" ou "pão brioche, cheddar, bacon"). Limite-se apenas a chamadas sensoriais e emocionais genéricas de valor (ex: "Sabor tradicional incomparável", "Ingredientes selecionados", "Feito com carinho"), sem detalhar o que compõe o produto.

### ESTILO VISUAL ANTI-IA & ULTRA-MINIMALISTA (REGRAS DE OURO):
- EVITE COMPLETAMENTE O VISUAL TÍPICO DE IA: sem brilhos artificiais exagerados, reflexos ultra-saturados de plástico, texturas emborrachadas ou iluminação "fantástica" neon irreal.
- O post deve ter estética de FOTOGRAFIA COMERCIAL AUTÊNTICA E REALISTA, com luz natural de estúdio ou luz ambiente realista, texturas orgânicas e sombras naturais.
- **MENOS É MAIS (EVITE EXCESSO DE ELEMENTOS)**: Não adicione elementos visuais desnecessários como formas flutuantes abstratas, faixas geométricas pesadas, setas, confetes, estrelinhas, ou múltiplos selos decorativos digitais. Mantenha a composição limpa, focada no assunto principal e com bastante espaço negativo.
- O design gráfico deve ser elegante, refinado e minimalista, lembrando postagens reais de grandes marcas nas redes sociais. A tipografia deve ser moderna, limpa, bem integrada ao fundo e com excelente legibilidade, sem efeitos 3D ou contornos pesados.
  
### DIRETRIZES DE GERAÇÃO DE VALOR (O QUE VOCÊ DEVE AGREGAR):
- Utilize técnicas de marketing e geração de valor para tornar o post altamente atraente e profissional:
  * Crie slogans e textos persuasivos e emocionais genéricos sobre o produto/tema (ex: se for hambúrguer: "Sabor artesanal indescritível", "O sabor que sua sexta merece", "Feito com ingredientes selecionados", "Suculência em cada mordida").
  * Use chamadas que despertem desejo sensorial ("Quentinho na sua mesa", "Textura perfeita", "Feito na hora").
  * Se cores foram especificadas, utilize-as de forma elegante e discreta. Caso contrário, adote uma paleta profissional e elegante adequada ao tema do post.
  * Integre elementos visuais de alta qualidade adequados ao produto (ex: fumaça saindo do hambúrguer, ingredientes frescos ao fundo discretamente desfocados com profundidade de campo rasa).
`;

    let formatStr = "Formato quadrado 1080x1080.";
    if (data.dimension === "3:4") {
      formatStr = "Proporção do design final: Retrato 3:4 (Feed do Instagram, 1080x1440). Como o tamanho de saída da imagem será cortado nas laterais para se ajustar ao formato 3:4, você DEVE concentrar e alinhar todos os elementos importantes do design (textos de títulos, slogans, produto) estritamente no centro horizontal da imagem. Deixe margens laterais esquerda e direita generosas e vazias (pelo menos 15% de cada lateral limpa, contendo apenas a cor de fundo sólida). Evite posicionar elementos importantes muito próximos das bordas superior e inferior, deixando uma margem de segurança de pelo menos 10% livre.";
    } else if (data.dimension === "9:16") {
      formatStr = "Proporção do design final: Stories/Vertical 9:16 (Stories do Instagram, 1080x1920). IMPORTANTE: Como a imagem original de saída é quadrada e será cortada nas laterais esquerda e direita para se ajustar ao formato vertical de Stories (9:16), e também para evitar que os elementos fiquem sob a interface nativa do Instagram (cabeçalho de usuário no topo e campo de mensagens no rodapé), você DEVE obrigatoriamente: 1) Agrupar e centralizar TODOS os elementos informativos (textos de títulos, slogans, produtos) estritamente na faixa vertical central da imagem. Deixe margens vazias gigantes nas laterais esquerda e direita (pelo menos 25% de largura livre in each lateral, contendo apenas o fundo sólido). 2) Manter margens de segurança verticais generosas no topo e no rodapé (deixando pelo menos 15% de altura vazia no topo e no rodapé). NENHUM texto ou produto deve se aproximar das bordas superior, inferior, esquerda ou direita. Tudo deve estar concentrado em uma 'ilha central vertical' segura para que nada seja cortado ou coberto pelas interfaces dos Stories.";
    }

    const colorInstructions = `
### PALETA DE CORES:
- Cor Principal: ${data.primaryColor || "Harmoniosa com o tema do post"}
- Cor Secundária: ${data.secondaryColor || "Complementar de alto contraste"}
`;

    const contactText = (profile?.contactNumber && profile.contactNumber.trim() && profile.contactNumber !== "Não fornecido")
      ? `Inclua o número de telefone de contato '${profile.contactNumber.trim()}' no post.`
      : "NÃO inclua nenhum número de telefone ou WhatsApp na imagem do post, pois o usuário não possui telefone de contato cadastrado.";

    const instagramText = (profile?.instagramProfile && profile.instagramProfile.trim() && profile.instagramProfile !== "Não fornecido")
      ? `Inclua o perfil do Instagram '${profile.instagramProfile.trim()}' no post.`
      : "NÃO inclua nenhum perfil ou arroba do Instagram na imagem do post, pois o usuário não possui Instagram cadastrado. Deixe a arte totalmente sem arroba ou ícone do Instagram.";

    const finalPrompt = `${basePrompt}\n\n• ${formatStr}\n${colorInstructions}\n${contactText}\n${instagramText}`;

    console.log("[generateFreePost] Prompt gerado:\n", finalPrompt);
    const imageUrl = await editImage(finalPrompt, targetImage, "medium");

    const elapsed = (Date.now() - startTime) / 1000;
    const tokenUsage = {
      promptCharacters: finalPrompt.length,
      estimatedPromptTokens: Math.ceil(finalPrompt.length / 4),
      imagesCount: 1,
      estimatedCostUsd: 0.04,
      elapsedTimeSeconds: Number(elapsed.toFixed(2)),
    };

    return {
      imageUrl,
      revisedPrompt: finalPrompt,
      tokenUsage,
    };
  } catch (error) {
    console.error("Erro no fluxo generateFreePost:", error);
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
  secondaryColor?: string,
  dimension: "1:1" | "3:4" | "9:16" = "1:1"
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

    let formatStr = "Formato quadrado 1080x1080.";
    if (dimension === "3:4") {
      formatStr = "Proporção do design final: Retrato 3:4 (Feed do Instagram, 1080x1440). Como o tamanho de saída da imagem será cortado nas laterais para se ajustar ao formato 3:4, você DEVE concentrar e alinhar todos os elementos importantes do design (o produto e textos) estritamente no centro horizontal da imagem. Deixe margens laterais esquerda e direita generosas e vazias (pelo menos 15% de cada lateral limpa, contendo apenas a cor de fundo sólida).";
    } else if (dimension === "9:16") {
      formatStr = "Proporção do design final: Stories/Vertical 9:16 (Stories do Instagram, 1080x1920). IMPORTANTE: Como a imagem original de saída é quadrada e será cortada nas laterais esquerda e direita para se ajustar ao formato vertical de Stories (9:16), e também para evitar que os elementos fiquem sob a interface nativa do Instagram, você DEVE obrigatoriamente: 1) Agrupar e centralizar o produto e elementos importantes estritamente na faixa vertical central da imagem. Deixe margens vazias gigantes nas laterais esquerda e direita (pelo menos 25% de largura livre in each lateral, contendo apenas o fundo sólido). 2) Manter margens de segurança verticais generosas no topo e no rodapé (deixando pelo menos 15% de altura vazia no topo e no rodapé).";
    }
    prompt += `\n\n• ${formatStr}`;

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

/**
 * Service orchestration function to dress a virtual model with the product clothing.
 */
export async function dressVirtualModel(
  base64Image: string,
  gender: "man" | "woman",
  styleType: "studio" | "ugc",
  poseScenario?: string,
  isBackView?: boolean
): Promise<GeneratedPostResponse> {
  try {
    const startTime = Date.now();
    let prompt = "";

    const genderNoun = gender === "woman" ? "female model" : "male model";

    const humanizationBlock = `
HUMANIZATION DETAILS:
- Skin Texture: Natural, unedited real human skin texture with visible fine pores, soft skin grain, subtle uneven skin tone, natural minor blemishes, and soft expression lines. No airbrushing, no smooth skin filters, no porcelain skin, no digital smoothing. Authentic human look.
- Face & Appearance: An attractive but natural everyday ${gender === "woman" ? "woman next-door look. Relatable facial features, natural asymmetrical smile, real everyday teeth (not blindingly white veneer teeth), natural everyday light makeup. She looks like a real person taking a photo for a local fashion store, not an idealized supermodel." : "guy next-door look. Relatable facial features, natural asymmetrical smile, real everyday teeth (not blindingly white veneer teeth). He looks like a real person taking a photo for a local fashion store, not an idealized supermodel."}
- Camera & Lighting: uneven indoor lighting, harsh daylight from a side window, ambient room lighting, slight camera grain, raw mobile camera lens effect.
`;

    if (isBackView) {
      if (styleType === "ugc") {
        prompt = `Full-body back view / rear view of the EXACT SAME ${gender === "woman" ? "young woman" : "young man"} from the reference image. The model has turned around 180 degrees to show the back of the outfit. Dress the model in the clothing item shown in the product reference inset in the top-right corner. The model retains the EXACT SAME hair length, hair color, skin tone, body build, and shoes as in the reference image. She is standing in the EXACT SAME location and environment with identical lighting. Shot from the same distance and eye-level angle. Completely remove and cover the inset image in the top-right corner, leaving a clean portrait.`;
        prompt += ` EXIGÊNCIA CRÍTICA: Use iluminação natural e estilo amador/cotidiano (shot on iPhone, candid phone photo, raw photo, amateur photography). Evite studio portrait, hyperrealistic, 4k, 8k, perfect lighting, softbox lighting, ring light, studio flash. ${humanizationBlock}`;
      } else {
        prompt = `Full-body back view / rear view of the EXACT SAME ${genderNoun} from the reference image. The model has turned around 180 degrees to show the back of the outfit. Dress the model in the clothing item shown in the product reference inset in the top-right corner. The model retains the EXACT SAME hair length, hair color, skin tone, body build, and shoes as in the reference image. She is standing in the EXACT SAME location and environment with identical lighting. Shot from the same distance and eye-level angle. Completely remove and cover the inset image in the top-right corner, leaving a clean portrait.`;
        prompt += " EXIGÊNCIA CRÍTICA: Use iluminação profissional de estúdio (softbox lighting, studio flash, perfect lighting). Evite shot on iPhone, candid phone photo, raw photo, amateur photography.";
      }
      prompt += " Remova a roupa da frente e substitua pelo design de costas do produto da imagem de costas. Preserve fielmente a cor, tecido, corte e detalhes da roupa original.";
    } else {
      if (styleType === "ugc") {
        let scenarioText = "";
        switch (poseScenario) {
          case "selfie_espelho":
            scenarioText = "quick mirror selfie holding a smartphone, bedroom or fitting room background, natural indoor light";
            break;
          case "selfie_frontal":
            scenarioText = "casual close-up front selfie, smiling and interacting with the camera, cozy indoor setting, natural light";
            break;
          case "cotidiano":
            scenarioText = "casual lifestyle shot, person sitting comfortably at a cafe table, relaxed posture, holding a cup, everyday vibe";
            break;
          case "movimento":
            scenarioText = "candid street style photo, caught mid-walk on a sidewalk, natural movement, looking slightly away from camera";
            break;
          case "pose_leve":
            scenarioText = "relaxed full-body outfit shot, leaning against a clean brick wall, hands in pockets, casual street fashion pose";
            break;
          case "sentada":
            scenarioText = "casual sitting pose, sitting on an urban stair step or local park bench, relaxed posture, looking away, street style";
            break;
          case "boutique_pose":
            scenarioText = "full-body, straight-on commercial fashion portrait inside a boutique setting, crossed leg pose, crossing one leg slightly in front of the other, right hand gently pinching the fabric hem of the clothing, left hand holding a small purse by her side, direct eye contact, soft smile, minimalist warm-toned boutique corner background featuring a textured sofa and cozy store setting";
            break;
          default:
            scenarioText = "candid street style photo, caught mid-walk on a sidewalk, natural movement, looking slightly away from camera";
        }

        prompt = `A ${scenarioText} of a ${gender === "woman" ? "young woman" : "young man"} wearing the clothing item from the input image. Realistic skin texture, everyday lifestyle aesthetic, unedited raw phone photo look.`;
        
        // Enforce gold keywords and avoid studio keywords for UGC
        prompt += ` EXIGÊNCIA CRÍTICA: Use iluminação natural (natural daylight, window light, overcast light, soft harsh shadows, uneven lighting) e estilo amador/cotidiano (shot on iPhone, candid phone photo, casual snapshot, street style photograph, raw photo, amateur photography). Evite studio portrait, hyperrealistic, 4k, 8k, perfect lighting, fashion campaign, commercial photoshoot, softbox lighting, ring light, studio flash, dramatic rim light. ${humanizationBlock}`;
      } else {
        // Estúdio (Profissional)
        if (gender === "woman") {
          prompt = "A professional studio portrait of a female model wearing the clothing item from the input image. High fashion pose, elegant dramatic stance, shot on professional camera. Perfect studio setup, softbox lighting, clean studio background, high-end commercial photoshoot look, crisp detail, realistic skin texture.";
        } else {
          prompt = "A professional studio portrait of a male model wearing the clothing item from the input image. Confident fashion campaign pose, shot on professional camera. Perfect studio setup, softbox lighting, clean neutral studio backdrop, high-end commercial photoshoot look, crisp detail, realistic skin texture.";
        }
        
        // Enforce studio keywords and avoid UGC keywords
        prompt += " EXIGÊNCIA CRÍTICA: Use iluminação profissional de estúdio (softbox lighting, ring light, studio flash, perfect lighting). Evite shot on iPhone, candid phone photo, casual snapshot, street style photograph, raw photo, amateur photography, mirror selfie, natural daylight.";
      }

      // Common instructions for realistic dressing
      prompt += " Remova e substitua completamente qualquer manequim, busto ou cabide da imagem de entrada. Vista a peça de roupa da foto de entrada perfeitamente no corpo do modelo humano de IA, preservando fielmente a cor, corte, estampa, tecido e modelagem original da roupa.";
    }

    console.log("Prompt gerado para vestir modelo virtual:\n", prompt);

    const imageUrl = await editImage(prompt, base64Image, "medium");

    const elapsed = (Date.now() - startTime) / 1000;
    const tokenUsage = {
      promptCharacters: prompt.length,
      estimatedPromptTokens: Math.ceil(prompt.length / 4),
      imagesCount: 1,
      estimatedCostUsd: 0.04,
      elapsedTimeSeconds: Number(elapsed.toFixed(2)),
    };

    return {
      imageUrl,
      revisedPrompt: prompt,
      tokenUsage,
    };
  } catch (error) {
    console.error("Erro no fluxo dressVirtualModel:", error);
    throw error;
  }
}

