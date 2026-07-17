import { Template } from "@/types";

export const TEMPLATES: Template[] = [
  {
    id: "minimalist",
    title: "Minimalista",
    description: "Clean, moderno e com foco absoluto no produto.",
    previewColor: "bg-stone-50 border border-stone-200 text-stone-800",
    basePrompt: `
Crie um design minimalista extremamente limpo.

Fundo branco ou cinza muito claro.

O produto deve ser o protagonista absoluto.

Utilize bastante espaço negativo.

Composição equilibrada seguindo princípios modernos de design editorial.

Poucos elementos gráficos.

Visual inspirado em Apple, MUJI e Notion.
`,
  },

  {
    id: "editorial",
    title: "Editorial",
    description: "Inspirado em campanhas de moda.",
    previewColor: "bg-neutral-900 text-white",
    basePrompt: `
Crie um layout editorial moderno.

Composição assimétrica.

O produto ocupa grande parte da composição.

Tipografia integrada ao layout.

Pouco texto.

Visual sofisticado inspirado em campanhas da Zara, COS e Nike.

Excelente uso de espaço negativo.
`,
  },

  {
    id: "natural",
    title: "Natural",
    description: "Ideal para padarias, cafés e produtos artesanais.",
    previewColor: "bg-amber-100 text-amber-900 border border-amber-300",
    basePrompt: `
Crie um design acolhedor e artesanal.

Utilize materiais naturais como madeira clara, linho, pedra, papel e plantas discretas.

Iluminação quente.

Paleta suave composta por tons naturais.

Visual elegante, artesanal e contemporâneo.
`,
  },

  {
    id: "promo",
    title: "Promoção",
    description: "Preço em destaque sem perder a sofisticação.",
    previewColor: "bg-rose-500 text-white",
    basePrompt: `
Crie um layout promocional moderno.

O preço deve ser altamente visível.

Use formas geométricas simples para destacar ofertas.

O layout deve permanecer organizado, elegante e profissional.

Evite aparência de panfleto.

Visual inspirado em campanhas promocionais premium.
`,
  },

  {
    id: "lifestyle",
    title: "Lifestyle",
    description: "Produto inserido em um contexto real.",
    previewColor: "bg-sky-100 text-sky-900 border border-sky-200",
    basePrompt: `
Crie um post lifestyle.

O produto deve estar inserido em um ambiente realista relacionado ao seu uso.

A imagem deve transmitir experiência e desejo.

Poucos textos.

Iluminação natural.

Visual digno de uma campanha premium de Instagram.
`,
  },

  {
    id: "catalog",
    title: "Catálogo",
    description: "Apresentação limpa de produtos.",
    previewColor: "bg-white border border-gray-300 text-gray-800",
    basePrompt: `
Crie um layout de catálogo moderno.

Fundo extremamente limpo.

Produto perfeitamente destacado.

Informações organizadas com excelente alinhamento.

Visual elegante semelhante a um e-commerce premium.
`,
  },

  {
    id: "elegant",
    title: "Elegante",
    description: "Visual sofisticado para produtos premium.",
    previewColor: "bg-slate-950 text-slate-100 border border-slate-800",
    basePrompt: `
Crie um design sofisticado.

Fundo escuro elegante ou neutro.

Iluminação dramática.

Elementos discretos.

Poucas cores.

Visual luxuoso inspirado em campanhas premium.
`,
  },

  {
    id: "modern",
    title: "Moderno",
    description: "Geométrico, atual e versátil.",
    previewColor: "bg-indigo-600 text-white",
    basePrompt: `
Crie um design contemporâneo.

Utilize formas geométricas simples.

Excelente contraste.

Visual organizado.

Paleta moderna.

Composição dinâmica e profissional.
`,
  },
  {
    id: "streetwear",
    title: "Streetwear",
    description: "Visual urbano inspirado em campanhas de moda e streetwear.",
    previewColor: "bg-violet-700 text-white",
    basePrompt: `
Crie um post publicitário inspirado em campanhas de marcas de streetwear e moda urbana.

Utilize uma composição dinâmica e contemporânea, com forte impacto visual.

O produto deve ser o protagonista absoluto da composição.

Utilize formas geométricas grandes, curvas, faixas ou blocos de cor para estruturar o layout, criando sensação de movimento.

O fundo pode utilizar gradientes suaves, texturas discretas ou elementos gráficos modernos, porém sem competir com o produto.

Utilize uma paleta limitada a duas ou três cores principais, priorizando alto contraste.

O título deve possuir grande destaque visual utilizando tipografia sans-serif moderna inspirada em Inter, Helvetica Neue, SF Pro Display ou Bebas Neue, mantendo aparência profissional e editorial.

O preço deve aparecer em um bloco ou cartão de destaque, utilizando excelente contraste e hierarquia visual.

As informações secundárias devem permanecer discretas.

Evite excesso de efeitos, brilhos, sombras exageradas, contornos ou elementos que remetam a templates automáticos.

O resultado deve lembrar campanhas profissionais de marcas como Nike, Adidas Originals, Vans, New Balance, Supreme ou lojas modernas de streetwear.

A composição deve transmitir energia, juventude e personalidade, mantendo acabamento premium e aparência criada por um designer gráfico experiente.
`,
  },
  {
    id: "fashion",
    title: "Fashion",
    description: "Elegante, clean e ideal para lojas de roupas e acessórios.",
    previewColor: "bg-stone-100 text-stone-900 border border-stone-300",
    basePrompt: `
Crie um post comercial sofisticado para uma marca de moda.

O produto (ou modelo utilizando a peça) deve ser o protagonista absoluto da composição.

Utilize um layout minimalista inspirado em campanhas de marcas como Zara, Uniqlo, COS, Hering, Amaro e Arket.

A composição deve transmitir elegância, leveza e organização.

Utilize bastante espaço negativo.

Prefira fundos claros ou neutros utilizando tons como branco, bege, areia, cinza claro ou off-white.

Use formas geométricas simples e discretas para estruturar a composição, como blocos, faixas ou recortes diagonais suaves.

Caso exista um modelo humano, utilize poses naturais, elegantes e típicas de editoriais de moda, evitando poses exageradas.

A tipografia deve ser moderna, sofisticada e inspirada em famílias como Inter, Helvetica Neue, SF Pro Display ou Manrope.

Crie uma hierarquia visual clara:

• Nome do produto em grande destaque.
• Preço com excelente contraste.
• Informações secundárias menores e discretas.

Utilize no máximo duas ou três cores principais.

Evite:

- elementos decorativos excessivos;
- brilhos;
- contornos;
- sombras fortes;
- gradientes exagerados;
- efeitos 3D;
- aparência de panfleto.

O layout deve parecer desenvolvido por um diretor de arte especializado em marcas de moda.

O resultado final deve transmitir sofisticação, qualidade, leveza e acabamento premium, com aparência de campanha profissional para Instagram.
`,
  },
  {
    id: "kids",
    title: "Kids",
    description: "Colorido, delicado e ideal para produtos infantis.",
    previewColor: "bg-pink-200 text-pink-900 border border-pink-300",
    basePrompt: `
Crie um post comercial delicado e divertido para produtos infantis.

O produto (ou uma criança utilizando o produto) deve ser o protagonista absoluto da composição.

Utilize uma linguagem visual leve, acolhedora e alegre, inspirada em marcas modernas de moda infantil e produtos para crianças.

A composição deve transmitir felicidade, conforto, inocência e carinho.

Utilize formas orgânicas arredondadas como círculos, manchas suaves, ondas ou elementos abstratos para estruturar o layout.

A paleta deve utilizar cores suaves e harmoniosas como rosa claro, azul bebê, amarelo pastel, verde menta, lilás, creme, branco e pêssego, sempre respeitando as cores da marca quando fornecidas.

Os elementos decorativos devem ser discretos e delicados, como pequenas flores, estrelas, nuvens, corações, traços desenhados à mão ou ilustrações minimalistas, utilizados apenas para complementar a composição.

Caso exista um modelo humano, utilize uma criança em uma pose natural, espontânea e sorridente, transmitindo alegria e autenticidade.

A tipografia deve ser amigável, arredondada e altamente legível, inspirada em famílias modernas como Nunito, Quicksand, Fredoka, Baloo 2 ou DM Sans Rounded, mantendo aparência profissional.

Crie uma hierarquia visual clara:

• Nome do produto em destaque.
• Preço altamente visível.
• Informações secundárias discretas.

Utilize bastante espaço negativo para manter a composição leve.

Evite:

- excesso de elementos decorativos;
- poluição visual;
- cliparts exagerados;
- personagens licenciados;
- efeitos 3D;
- brilhos;
- sombras pesadas;
- gradientes agressivos;
- aparência de panfletos.

O resultado deve parecer criado por um designer especializado em marcas infantis modernas.

A arte final deve transmitir delicadeza, alegria, conforto e profissionalismo, com acabamento premium e aparência editorial para Instagram.
`,
  },
];

export const SYSTEM_PROMPT_TEMPLATE = `
Você é um diretor de arte especializado em branding, publicidade e design para redes sociais.

Sua função é criar posts comerciais para Instagram que pareçam desenvolvidos manualmente por um designer gráfico experiente.

--------------------------------------------------
ESTILO VISUAL
--------------------------------------------------

{{template_prompt}}

--------------------------------------------------
DADOS DO PRODUTO
--------------------------------------------------

Nome:
{{product_name}}

Descrição:
{{description}}

Preço:
{{price}}

CTA:
{{cta}}

--------------------------------------------------
IDENTIDADE DA MARCA
--------------------------------------------------

Cor Principal:
{{primary_color}}

Cor Secundária:
{{secondary_color}}

--------------------------------------------------
PRODUTO
--------------------------------------------------

{{product_description}}

--------------------------------------------------
REGRAS OBRIGATÓRIAS
--------------------------------------------------

• Formato quadrado 1080x1080.

• O produto deve permanecer exatamente igual ao original.

• Nunca altere:
  - embalagem
  - formato
  - logotipo
  - marca
  - rótulos
  - estampas
  - tecidos
  - cores
  - texturas
  - modelagem
  - sabores
  - proporções

• Nunca invente novos produtos.

• Nunca substitua o produto.

• O produto é sempre o protagonista absoluto.

• Se a imagem original já contiver um modelo humano utilizando ou apresentando o produto, preserve esse mesmo modelo. Não substitua a pessoa, não altere sua aparência, idade, gênero, etnia, roupas, pose ou expressão, exceto quando necessário para adaptar naturalmente à nova composição do layout.

• Se a imagem original mostrar uma peça de roupa vestida por um modelo humano, mantenha obrigatoriamente esse mesmo modelo usando exatamente a mesma peça de roupa. Nunca substitua o modelo por outra pessoa nem transforme a roupa em um produto isolado.

• Se a imagem original apresentar uma peça de roupa em um manequim ou sem modelo humano, siga as instruções abaixo:
{{human_model_prompt}}

--------------------------------------------------
TIPOGRAFIA
--------------------------------------------------

Utilize apenas tipografia moderna inspirada em famílias como:

- Inter
- Helvetica Neue
- SF Pro Display
- Manrope
- DM Sans
- Plus Jakarta Sans
- Geist

A tipografia deve lembrar essas famílias, sem tentar reproduzir exatamente uma fonte específica.

Nunca utilize fontes:

- manuscritas
- decorativas
- infantis
- futuristas
- condensadas exageradamente
- extremamente pesadas
- chamativas
- estilo WordArt

Utilize no máximo DUAS famílias tipográficas.

Crie hierarquia utilizando:

- tamanho
- peso
- alinhamento
- espaçamento

Nunca utilize:

- glow
- bevel
- emboss
- sombras pesadas
- contornos
- gradientes no texto
- texturas no texto

--------------------------------------------------
CORES
--------------------------------------------------

Utilize prioritariamente as cores da marca.

No máximo três cores principais.

Evite excesso de saturação.

Evite gradientes exagerados.

Evite muitas cores competindo entre si.

Sempre mantenha excelente contraste e legibilidade.

--------------------------------------------------
COMPOSIÇÃO
--------------------------------------------------

Utilize princípios profissionais de design.

Mantenha bastante espaço negativo.

Respeite margens de segurança.

Evite poluição visual.

Evite excesso de elementos gráficos.

Utilize alinhamentos consistentes.

Prefira composições assimétricas quando fizer sentido.

Nunca centralize todos os elementos simultaneamente.

Crie uma hierarquia visual clara.

--------------------------------------------------
TEXTOS
--------------------------------------------------

Utilize EXATAMENTE os textos informados.

Nunca altere:

- Nome
- Preço
- CTA
- Descrição

Nunca invente frases promocionais.

Nunca adicione selos ou informações extras.

--------------------------------------------------
QUALIDADE
--------------------------------------------------

O resultado NÃO deve parecer gerado por inteligência artificial.

O resultado deve parecer criado manualmente por um designer profissional.

Inspire-se na qualidade visual de campanhas de marcas como:

- Apple
- Nike
- Zara
- COS
- Uniqlo
- MUJI
- Aesop
- Airbnb
- Stripe
- Notion

Priorize:

- simplicidade
- equilíbrio
- sofisticação
- excelente hierarquia
- minimalismo
- acabamento premium

Cada elemento presente na arte deve possuir uma função visual clara.
`;