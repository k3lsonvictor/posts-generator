import type { Template } from "@/types";

export const TEMPLATES: Template[] = [
  //   {
  //     id: "daily-story-good-morning",
  //     title: "Story de Bom Dia & Rotina (Clean)",
  //     description: "Layout vertical acolhedor e minimalista para aberturas de expediente, frases matinais e engajamento nos Stories.",
  //     category: "Stories",
  //     subcategory: "Engajamento Diário",
  //     previewColor: "bg-orange-100 text-orange-900",
  //     basePrompt: `
  // Crie uma imagem vertical no formato 9:16 voltada para Stories do Instagram, transmitindo uma sensação acolhedora, autêntica e de rotina real de trabalho.

  // ### 1. Fotografia de Fundo (Achegante e Natural)
  // - Foto estilo lifestyle em alta definição com iluminação natural de manhã (ex: uma xícara de café quente em uma mesa de madeira clara, balcão de loja organizado com luz do sol entrando, ou ambiente de trabalho agradável).
  // - Profundidade de campo suave (fundo levemente desfocado para dar destaque às texturas).

  // ### 2. Safe Zone & Composição
  // - Mantenha os 15% superiores e os 20% inferiores completamente limpos de texto (área reservada para a interface do Instagram).
  // - Posicione o texto estritamente na área central do Story.

  // ### 3. Tipografia e Mensagem
  // - **Frase Principal:** Texto curto e amigável no centro (ex: "Bom dia! Loja aberta e cheia de novidades por aqui. ✨").
  // - Tipografia minimalista, moderna, em cor contrastante legível (preto suave ou branco com leve sombra projetada).
  // - Visual limpo, sem caixas de texto pesadas, botões de ação ou selos promocionais de varejo.

  // ### Estilo Visual
  // - Estética: Orgânica, humana, clean e espontânea.
  // - Não deve parecer um anúncio ou panfleto comercial, mas sim um registro autêntico do dia a dia da empresa.
  // `,
  //   },
  //   {
  //     id: "minimalist",
  //     title: "Minimalista",
  //     description: "Clean, moderno e com foco absoluto no produto.",
  //     previewColor: "bg-stone-50 border border-stone-200 text-stone-800",
  //     category: "Geral",
  //     subcategory: "Minimalista",
  //     basePrompt: `
  // Crie um design minimalista extremamente limpo.

  // Fundo branco ou cinza muito claro.

  // O produto deve ser o protagonista absoluto.

  // Utilize bastante espaço negativo.

  // Composição equilibrada seguindo princípios modernos de design editorial.

  // Poucos elementos gráficos.

  // Visual inspirado em Apple, MUJI e Notion.
  // `,
  //   },
  //   {
  //     id: "editorial",
  //     title: "Editorial",
  //     description: "Inspirado em campanhas de moda.",
  //     previewColor: "bg-neutral-900 text-white",
  //     category: "Moda",
  //     subcategory: "Editorial",
  //     basePrompt: `
  // Crie um layout editorial moderno.

  // Composição assimétrica.

  // O produto ocupa grande parte da composição.

  // Tipografia integrada ao layout.

  // Pouco texto.

  // Visual sofisticado inspirado em campanhas da Zara, COS e Nike.

  // Excelente uso de espaço negativo.
  // `,
  //   },
  //   {
  //     id: "natural",
  //     title: "Natural",
  //     description: "Ideal para padarias, cafés e produtos artesanais.",
  //     previewColor: "bg-amber-100 text-amber-900 border border-amber-300",
  //     category: "Comércio",
  //     subcategory: "Artesanal",
  //     basePrompt: `
  // Crie um design acolhedor e artesanal.

  // Utilize materiais naturais como madeira clara, linho, pedra, papel e plantas discretas.

  // Iluminação quente.

  // Paleta suave composta por tons naturais.

  // Visual elegante, artesanal e contemporâneo.
  // `,
  //   },
  //   {
  //     id: "promo",
  //     title: "Promoção",
  //     description: "Preço em destaque sem perder a sofisticação.",
  //     previewColor: "bg-rose-500 text-white",
  //     category: "Geral",
  //     subcategory: "Promocional",
  //     basePrompt: `
  // Crie um layout promocional moderno.

  // O preço deve ser altamente visível.

  // Use formas geométricas simples para destacar ofertas.

  // O layout deve permanecer organizado, elegante e profissional.

  // Evite aparência de panfleto.

  // Visual inspirado em campanhas promocionais premium.
  // `,
  //   },
  //   {
  //     id: "lifestyle",
  //     title: "Lifestyle",
  //     description: "Produto inserido em um contexto real.",
  //     previewColor: "bg-sky-100 text-sky-900 border border-sky-200",
  //     category: "Geral",
  //     subcategory: "Lifestyle",
  //     basePrompt: `
  // Crie um post lifestyle.

  // O produto deve estar inserido em um ambiente realista relacionado ao seu uso.

  // A imagem deve transmitir experiência e desejo.

  // Poucos textos.

  // Iluminação natural.

  // Visual digno de uma campanha premium de Instagram.
  // `,
  //   },
  //   {
  //     id: "catalog",
  //     title: "Catálogo",
  //     description: "Apresentação limpa de produtos.",
  //     previewColor: "bg-white border border-gray-300 text-gray-800",
  //     category: "Geral",
  //     subcategory: "Catálogo",
  //     basePrompt: `
  // Crie um layout de catálogo moderno.

  // Fundo extremamente limpo.

  // Produto perfeitamente destacado.

  // Informações organizadas com excelente alinhamento.

  // Visual elegante semelhante a um e-commerce premium.
  // `,
  //   },
  //   {
  //     id: "elegant",
  //     title: "Elegante",
  //     description: "Visual sofisticado para produtos premium.",
  //     previewColor: "bg-slate-950 text-slate-100 border border-slate-800",
  //     category: "Geral",
  //     subcategory: "Premium",
  //     basePrompt: `
  // Crie um design sofisticado.

  // Fundo escuro elegante ou neutro.

  // Iluminação dramática.

  // Elementos discretos.

  // Poucas cores.

  // Visual luxuoso inspirado em campanhas premium.
  // `,
  //   },
  //   {
  //     id: "modern",
  //     title: "Moderno",
  //     description: "Geométrico, atual e versátil.",
  //     previewColor: "bg-indigo-600 text-white",
  //     category: "Geral",
  //     subcategory: "Moderno",
  //     basePrompt: `
  // Crie um design contemporâneo.

  // Utilize formas geométricas simples.

  // Excelente contraste.

  // Visual organizado.

  // Paleta moderna.

  // Composição dinâmica e profissional.
  // `,
  //   },


  // ---------------------------------------------------------------
  // PRODUTO
  // ---------------------------------------------------------------

  {
    id: "dark-fashion",
    title: "Dark Fashion",
    description: "Campanhas sofisticadas com visual cinematográfico e premium.",
    previewColor: "bg-zinc-950 text-zinc-100 border border-zinc-800",
    category: "Moda",
    subcategory: "Moda Adulta",
    basePrompt: `
Crie um post comercial inspirado em campanhas premium de moda e alta costura.

A composição deve transmitir força, exclusividade e sofisticação.

O modelo humano utilizando a roupa deve ocupar grande parte da composição, tornando-se o principal elemento visual.

Utilize iluminação cinematográfica com sombras profundas e luz direcional suave para criar volume e contraste.

Prefira fundos escuros, minimalistas e sofisticados, utilizando concreto, metal, vidro fumê, estúdio escuro, superfícies foscas ou gradientes discretos.

A paleta deve permanecer extremamente limitada, utilizando predominantemente:

- preto
- grafite
- cinza escuro
- branco

Utilize apenas uma cor de destaque quando necessário (como vermelho, azul royal ou dourado discreto), sempre respeitando a identidade visual da marca.

Utilize tipografia grande, forte e impactante inspirada em campanhas editoriais modernas.

Os títulos podem ocupar boa parte da composição, ficando parcialmente atrás ou ao lado do modelo para criar profundidade visual, sem comprometer a leitura.

A hierarquia deve seguir:

. Logo da empresa.
• Nome da coleção ou produto em destaque.
• Informações secundárias discretas.
• Data, CTA ou preço pequenos e elegantes.

Utilize bastante espaço negativo.

Evite excesso de elementos gráficos.

Evite ícones, cliparts, selos promocionais e efeitos chamativos.

Nunca utilize brilhos exagerados, gradientes fortes, contornos ou efeitos 3D.

O layout deve parecer uma campanha oficial de lançamento de uma marca premium.

Inspire-se na linguagem visual de marcas como:

- Nike
- Adidas Originals
- HUGO
- Zara
- COS
- Represent
- Fear of God Essentials
- AllSaints
- Calvin Klein
- Stone Island

O resultado final deve transmitir exclusividade, moda contemporânea, elegância e acabamento editorial de alto padrão.
`,
  },
  {
    id: "streetwear",
    title: "Streetwear",
    description: "Visual urbano inspirado em campanhas de moda e streetwear.",
    previewColor: "bg-violet-700 text-white",
    category: "Moda",
    subcategory: "Moda Adulta",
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
    category: "Moda",
    subcategory: "Moda Adulta",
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

. Logo da empresa.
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
    id: "fashion-duo-spotlight-light",
    title: "Promo da Semana - Duplo Destaque",
    description: "Layout vertical leve e luminoso com fundo em tons de creme/off-white, padrão geométrico sutil e dois quadros ovais intercalados.",
    category: "Moda",
    subcategory: "Promoção",
    previewColor: "bg-stone-100 text-stone-800",
    basePrompt: `
Crie um post/story profissional para Instagram focado no varejo de moda, vestuário ou acessórios, destacando dois produtos ou variações em uma composição clara, luminosa e elegante.

A arte deve ter formato vertical (9:16) e seguir uma estética clean e sofisticada, perfeita para coleções de primavera/verão, alfaiataria ou moda feminina premium.

### 1. Fundo e Padrão Visual (Tema Claro)
- **Fundo Principal:** Uma cor sólida e suave em tom de off-white, creme claro, marfim ou areia bem suave, transmitindo sensação de leveza e sofisticação.
- **Textura/Padrão:** Aplique em todo o fundo um padrão geométrico sutil de linhas finas e delicadas em baixa opacidade (estilo azulejaria geométrica, estrelas de quatro pontas ou linhas cruzadas) em tom bege suave, champanhe ou dourado pálido, para criar profundidade sem poluir o visual.

### 2. Cabeçalho e Identidade Visual
- **Topo:** No topo centralizado, insira um ícone geométrico minimalista (como uma estrela serrilhada/selo com o símbolo "%" no centro) em contorno dourado ou marrom suave.
- **Headline em Duas Camadas:** 
  - A palavra principal (ex: "PROMO" ou o título informado pelo usuário) em letras maiúsculas, tipografia sem serifa vazada (estilo outline/contorno fino) em tom marrom elegante ou dourado escuro.
  - Logo abaixo, o texto secundário (ex: "da semana" ou subtítulo informado) em tipografia cursiva (script), fluida e em negrito, em tom dourado/terracota ou marrom quente sólido, criando uma sobreposição elegante.

### 3. Composição e Molduras das Fotos (Layout Intercalado)
- **Fotos dos Produtos:** Exiba DUAS fotos de produtos (ou modelos) recortadas dentro de molduras ovais verticais e alongadas com bordas finas em tom dourado/champanhe.
- **Disposição Ascendente/Descendente:**
  - **Lado Direito (Superior):** Uma foto oval posicionada na metade superior direita.
  - **Lado Esquerdo (Inferior):** Uma segunda foto oval posicionada na metade inferior esquerda.
- **Cards de Descrição/Preço:** 
  - Alinhados ao lado de cada moldura oval, crie cards retangulares com cantos totalmente arredondados (estilo pílula).
  - O fundo dos cards deve ser um branco puro ou creme sutil com bordas finas em tom dourado pálido, destacando-se suavemente do fundo principal.
  - Dentro do card esquerdo (superior): Nome do produto e Preço em fonte serifada elegante na cor marrom escura ou bordô.
  - Dentro do card direito (inferior): Nome da segunda opção e Preço no mesmo estilo tipográfico.

### 4. Rodapé e Aviso de Oferta
- No canto inferior direito, adicione um ícone minimalista de sino (notificação) em contorno dourado ou marrom suave.
- Logo abaixo do sino, inclua um pequeno texto explicativo/aviso (ex: "Oferta por tempo limitado ou até acabar o estoque!") em tipografia serifada, delicada, itálica e na cor marrom escuro ou bege queimado.

### Regras de Estilo e Consistência
- O contraste deve ser harmonioso e suave: fundo claro (creme/off-white) com grafismos em tom champanhe, textos e contornos em dourado, marrom ou terracota.
- A tipografia dos preços e títulos deve transmitir sofisticação e leveza (fontes refinadas como Playfair Display, Cormorant Garamond, Montserrat ou Bodoni).
- Evite sombras pesadas, elementos pretos muito agressivos ou cores extremamente saturadas.
`,
  },
  {
    id: "fashion-combo-pinwheel",
    title: "Varejo Moda - Combo/Look Completo",
    description: "Layout dinâmico com arcos curvos no fundo, produtos em cabides sobrepostos e card de oferta bicolor.",
    category: "Moda",
    subcategory: "Destaque",
    previewColor: "bg-red-900 text-white",
    basePrompt: `
Crie um post profissional e moderno para Instagram focado no varejo de moda, vestuário e montagem de looks completos (combos de peças).

A composição deve transmitir movimento e dinamismo através de um fundo geométrico curvo e exibição realista dos produtos.

### 1. Fundo e Grafismo de Fundo
- **Fundo Principal:** Fundo cinza-claro muito suave ou off-white com sombras projetadas realistas dos produtos para dar profundidade de estúdio.
- **Forma Geométrica Dinâmica:** No centro do fundo, aplique uma forma gráfica expansiva estilo catavento/hélice com faixas em arcos curvos num tom de vermelho escuro vibrante (carmim ou bordô), criando uma sensação de movimento de trás para a frente que envolve os produtos.

### 2. Disposição dos Produtos (Looks/Combos)
- Exiba duas peças de vestuário penduradas em cabides de madeira rústica, dispostas de forma levemente sobreposta e desalinhada em termos de profundidade:
  - **Peça Superior (Fundo):** Exiba uma das peças (ex: calça, saia ou shorts jeans) centralizada levemente mais ao alto.
  - **Peça Inferior (Frente):** Exiba a outra peça (ex: camisa, blusa ou casaco) posicionada à esquerda, sobrepondo parcialmente a peça do fundo, com recorte perfeito e iluminação de estúdio fotográfico.

### 3. Card de Oferta Bicolor Flutuante
- No canto inferior direito, crie um card retangular vertical com cantos bastante arredondados, dividido horizontalmente em duas seções de cores:
  - **Seção Superior do Card (Branca):** Fundo branco limpo, contendo a headline ("Confra nossa coleção especial..." ou título informado) em texto sem serifa, centralizado, de cor escura.
  - **Ícone do Card:** Na divisão exata entre as duas metades do card, adicione um selo circular com o ícone de uma sacola de compras ou tag de oferta.
  - **Seção Inferior do Card (Vermelho Escuro):** Fundo vermelho escuro sólido (combinando com as faixas do fundo). Exiba o nome do combo ("Camisa + Saia Jeans" ou o nome do produto informado) em texto branco e, logo abaixo, o Preço ("Por R$ 99,90") com os números em tamanho gigante, negrito e na cor branca, com o "Por R$" menor empilhado à esquerda.

### 4. Cabeçalho e Rodapé Institucionais
- **Topo Esquerdo:** Uma aba ou caixa branca arredondada descendo da borda superior para abrigar a logo ou site da marca.
- **Rodapé:** Na base da arte, adicione o nome da marca/site alinhado à esquerda e o arroba da rede social alinhado à direita, separados por uma linha fina e elegante.

### Regras de Estilo e Consistência
- Tipografia estritamente geométrica e sem serifa (ex: Montserrat, Inter ou SF Pro Display).
- A imagem dos produtos e dos cabides deve parecer uma fotografia real de estúdio comercial de moda.
- Mantenha o equilíbrio do contraste: o vermelho escuro é usado como ponto de atração visual (fundo e card) sem sobrecarregar a visualização das roupas.
`,
  },
  {
    id: "editorial-fashion-promo",
    title: "Promoção de Moda Elegante / Editorial",
    description: "Layout de alta moda minimalista e sofisticado para campanhas de datas comemorativas e descontos, com estética limpa e foco em branding de valor.",
    category: "Moda",
    subcategory: "Promocional Elegante",
    previewColor: "bg-stone-200 text-stone-900",
    basePrompt: `
Crie uma peça publicitária de moda elegante e minimalista para campanha promocional (ex: Dia dos Namorados, Liquidação de Estação ou Coleção Especial), no estilo editorial de revista de luxo.

Evite completamente elementos 3D chamativos, brilhos excessivos, selos de varejo populares, fundos carregados de néon ou poluição visual.

### 1. Composição Visual e Fundo
- **Fundo:** Cor sólida ou gradiente extremamente suave em tons neutros, quentes e sofisticados (ex: off-white, bege claro, champanhe, nude, fiação de linho ou cinza editorial).
- **Fotografia Principal:** Imagem em alta definição de um casal elegante ou modelos usando a coleção, posicionada com destaque e espaço para respirar (enquadramento corpo inteiro ou meio corpo). A iluminação da foto deve ser natural e suave.
- Mantenha áreas limpas de fundo (espaço negativo) para aplicação dos textos sem sobrepor os rostos ou detalhes das roupas.

### 2. Tipografia e Identidade (Topo e Headline)
- **Logomarca:** Aplicada de forma discreta, centralizada ou alinhada à esquerda no topo superior, em preto ou tom escuro refinado.
- **Título da Campanha:** Use uma tipografia Serifada elegante e de alta moda (estilo Vogue, Harper's Bazaar ou Didot) em tamanho médio/grande.
  - Exemplo: "Dia dos Namorados", "Especial de Amor", "Summer Sale".
- **Subtítulo Sutil:** Uma linha delicada em fonte sem serifa minimalista com rastreamento de letras espaçado (letter-spacing amplo). Exemplo: "O  A M O R  C O M B I N A  C O M  E S T I L O".

### 3. Chamada de Oferta (Elegante e Integrada)
- **Porcentagem de Desconto:** Em vez de blocos 3D chamativos, apresente a oferta de forma tipográfica limpa e direta.
  - Exemplo: "25% OFF" escrito em fonte sem serifa fina (light) ou clássica em tamanho destacado, mas perfeitamente integrada ao layout.
  - Frase de apoio minimalista: "em toda a loja" ou "seleção especial de peças".
- **Selo/Tag de Apoio (Opcional):** Se houver selo, deve ser uma moldura geométrica fina (linhas finas pretas ou douradas foscas), minimalista e sem gradientes pesados.

### 4. Rodapé e Informações
- Mantenha o rodapé ultra limpo na base do design.
- Texto pequeno, refinado e alinhado (ex: "Consulte condições nas lojas físicas e online • www.sualoja.com.br").
- Ícones de redes sociais minimalistas e vetorizados em linhas finas.

### Estilo e Acabamento
- Estética: Minimalista, editorial, limpa, refinada e contemporânea.
- Sensação transmitida: Exclusividade, bom gosto, elegância e desejo pela marca.
`,
  },
  {
    id: "casual-urban-fashion-promo",
    title: "Promoção de Moda Casual / Pop Urbana (Clean)",
    description: "Layout comercial moderno, vibrante e acessível para roupas do dia a dia, com foco direto na oferta e zero poluição visual de ícones genéricos.",
    category: "Moda",
    subcategory: "Casual Pop",
    previewColor: "bg-amber-400 text-slate-900",
    basePrompt: `
Crie uma peça publicitária vibrante, moderna e acessível para loja de moda casual e roupas do dia a dia (estilo vestuário urbano, jeans, camisetas, vestidos leves).

O design deve ser limpo, focado e profissional, transmitindo a sensação de preços acessíveis e ofertas imperdíveis sem nenhum tipo de poluição visual.

### 1. Fundo e Composição
- **Fundo:** Combinação de blocos de cores sólidas (*color blocking*) limpos e sem textura (ex: fundo bege/off-white de base combinado com formas geométricas bem definidas em cores quentes como amarelo, vermelho ou coral).
- **Fotografia:** Pessoas/modelos reais em alta definição com visual casual, sorridentes, vestindo jeans e roupas do dia a dia em pose descontraída e natural.
- **PROIBIDO:** Não adicione micrografismos de preenchimento ao fundo, tais como matrizes de pontinhos (dot patterns), linhas/riscos diagonais de enfileiramento, corações rabiscados ou elementos soltos sem função. Mantenha os cortes geométricos puros e limpos.

### 2. Headlines e Chamadas (Topo)
- **Selo/Tag do Tema:** Uma tag plana e discreta no topo superior esquerdo em caixa alta (ex: "ESPECIAL MODA CASUAL" ou "TODA A LOJA").
- **Título da Campanha:** Em tipografia moderna, sem serifa, robusta e em caixa alta (bold/extrabold), em cor escura de alto contraste (preto ou azul-marinho).
  - Exemplos: "MÊS DOS NAMORADOS", "OFERTAS DA SEMANA", "LOOKS DO DIA A DIA".
- **Subtítulo Curto:** Apenas uma frase explicativa simples e direta em tipografia limpa (ex: "Estilo, conforto e ótimos preços para você e para quem você ama!").

### 3. Bloco de Oferta (Ponto Focal Principal)
- **Destaque do Desconto:** Apresente a promoção em um único bloco retangular de cor sólida vibrante (ex: caixa vermelha ou amarela com cantos arredondados) contendo o valor ("25% OFF" ou "ATÉ 50% OFF") e o escopo ("EM TODA A LOJA") em texto grande e legível.
- **PROIBIDO:** É estritamente proibido criar sub-blocos com trios de ícones genéricos (como "peças para todos os estilos", "preços no bolso", "qualidade que você merece") ou círculos explicativos abaixo do desconto. A área abaixo do bloco de desconto deve permanecer limpa.

### 4. Chamada para Ação e Rodapé
- **Botão de Ação (CTA):** Posicione o botão estilo pílula (*pill button*) em tom escuro contrastante logo abaixo do bloco de oferta, com uma frase curta de ação: "VEM GARANTIR O SEU LOOK! >".
- **Rodapé Unificado:** Na base total da imagem, utilize uma faixa de cor sólida contendo as informações essenciais (Endereço, WhatsApp e Instagram) alinhadas horizontalmente de forma organizada e limpa, usando ícones minimalistas em uma só cor.

### Estilo Visual e Sensação Transmitida
- Estética: Urbana, jovem, popular, extremamente limpa e com excelente uso do espaço de respiro (espaço negativo).
- Transmite: "Moda acessível", "Clareza", "Profissionalismo" e "Oferta real de alta conversão".
`,
  },
  {
    id: "clean-casual-fathers-day",
    title: "Dia dos Pais / Direto e Humano",
    description: "Layout limpo, sem poluição de minavitrines ou excesso de cards, focado na emoção da foto e na oferta principal.",
    category: "Moda",
    subcategory: "Datas Comemorativas",
    previewColor: "bg-slate-800 text-white",
    basePrompt: `
Crie um anúncio limpo, moderno e profissional para o Dia dos Pais em loja de moda casual.

IMPORTANTE: Evite ao máximo poluição visual. NÃO crie sub-boxes, mini vitrines de produtos (como polo, relógio, tênis isolados), múltiplos selos concorrentes ou ícones redundantes. Mantenha o design com bastante espaço de respiro (espaço negativo) para que NÃO pareça gerado automaticamente por IA.

### 1. Fotografia e Layout Geral
- **Estilo da Foto:** Pai e filho em momento espontâneo e afetuoso, com roupas casuais reais. A iluminação deve ser natural e fotográfica (não hiper-realista ou plastificada).
- **Composição:** A foto deve ocupar pelo menos 50% a 60% do espaço (seja na lateral ou na metade superior), dando leveza e conexão emocional ao anúncio.

### 2. Mensagem e Oferta (Ponto Focal Único)
- **Título:** "DIA DOS PAIS" em fonte sem serifa sólida, limpa e moderna.
- **Subtítulo Curto:** Uma única frase leve (ex: "Presentes que combinam amor e estilo.").
- **Destaque da Oferta:** APENAS UM bloco de destaque para a promoção (ex: um retângulo elegante com "25% OFF em toda a linha masculina"). 
- Proibido colocar outros selos flutuantes, selos de "kit", ou caixas de "embalagem grátis" competindo pelo olhar.

### 3. Rodapé Minimalista
- Um rodapé fino e limpo na base, contendo apenas:
  - Botão de ação direto: "Garanta o presente dele" ou "Compre pelo WhatsApp".
  - Informações essenciais alinhadas em uma única linha (Endereço e WhatsApp/Site).

### Estilo e Sensação Transmitida
- Design gráfico minimalista, focado em hierarquia limpa.
- Sensação: Feito por uma agência de publicidade de moda real, direto ao ponto, elegante e focado em alta conversão no Instagram/Feed.
`,
  },
  {
    id: "fashion-editorial-slant",
    title: "Moda Editorial - Corte Inclinado",
    description: "Layout estilo editorial de moda com fotos sobrepostas e ligeiramente inclinadas, tag de oferta e tipografia minimalista.",
    category: "Moda",
    subcategory: "Moda Adulta",
    previewColor: "bg-red-950 text-stone-100",
    basePrompt: `
Crie um post profissional em estilo editorial de moda e vestuário, ideal para coleções de outono/inverno, tricô, moda básica ou peças aconchegantes.

A composição visual deve ser dividida em duas colunas verticais (layout assimétrico) com sobreposição dinâmica de fotografias e foco em tipografia minimalista.

### 1. Divisão do Layout e Fundo
- **Coluna da Esquerda (Fotos/Galeria):** Ocupa cerca de 50% a 55% da largura. Deve conter duas fotografias de alta resolução do produto/modelo:
  - **Foto Superior:** Ligeiramente rotacionada/inclinada para a esquerda (estilo foto impressa/polaroid sobreposta), projetando uma sombra suave e realista sobre a foto de baixo.
  - **Foto Inferior:** Retangular e perfeitamente alinhada com a base da arte, mostrando detalhes de textura, pilhas de roupas dobradas ou variações de cores.
- **Coluna da Direita (Área de Texto e Fundo Escuro):** Fundo sólido e elegante em tom de vermelho escuro fechado (como vinho encorpado, bordô ou terracota profunda). O fundo deve ser limpo e fosco para dar destaque às informações.

### 2. Elementos Gráficos e Tag de Oferta
- No topo da coluna da direita, adicione um ícone em formato de tag de desconto/etiqueta de roupas pendurada por um fio minimalista.
- A etiqueta deve ser em tom vermelho vivo ou destaque contrastante, contendo o símbolo de porcentagem (%) em cor clara (creme ou off-white).

### 3. Tipografia e Hierarquia do Preço
- Todas as informações de texto devem ficar alinhadas à esquerda na coluna da direita, utilizando tipografia e texto em tom creme, off-white ou bege claro para máximo contraste e sofisticação:
  - **Subtítulo/Categoria:** Texto em caixa alta (ex: "BÁSICO" ou categoria informada pelo usuário) em fonte sem serifa, leve e com bom espaçamento entre letras.
  - **Título do Produto:** Logo abaixo, o NOME DO PRODUTO INFORMADO PELO USUÁRIO (ex: "SUÉTER") em caixa alta, tamanho grande e peso extra-bold/negrito para leitura imediata.
  - **Prefixo do Preço:** Texto secundário em caixa baixa ("a partir de" ou condição informada) em peso regular.
  - **Preço Principal:** O valor em tamanho gigante e negrito. O valor numérico deve ser renderizado em tom vermelho claro vibrante, coral ou creme de altíssimo contraste contra o fundo escuro.

### 4. Rodapé Institucional
- Na parte inferior da coluna de texto, insira a identificação da marca ou rede social (ex: "@grandesite" ou o usuário informado) em tipografia sem serifa, limpa, discreta e em tom claro.

### Regras de Estilo e Consistência
- Utilize tipografia moderna e elegante (como Montserrat, Inter, SF Pro Display ou DM Sans).
- A inclinação da foto superior deve ser sutil e natural para passar sensação de catálogo ou revista de moda moderna.
- Evite sombras pesadas fora do contorno da foto superior, brilhos artificiais, degrades poluídos ou excesso de texto.
`,
  },
  {
    id: "luxury-single-oval-light",
    title: "Boutique Luxo - Destaque Oval Minimalista",
    description: "Design minimalista e luminoso com fundo em tom creme/off-white, moldura oval de borda dupla, arcos delicados e card de preço sofisticado.",
    category: "Moda",
    subcategory: "Moda Adulta",
    previewColor: "bg-stone-100 text-amber-900",
    basePrompt: `
Crie um post profissional e minimalista para Instagram focado no varejo de moda de alto padrão, bolsas, calçados, joias, perfumaria ou acessórios de luxo.

A composição visual deve transmitir sofisticação, leveza, delicadeza e elegância atemporal, utilizando espaço negativo amplo e elementos geométricos finos sobre uma paleta clara e Luminosa.

### 1. Fundo e Grafismo Minimalista (Tema Claro)
- **Fundo Principal:** Uma cor sólida e suave em tom de off-white, creme claro, marfim, champanhe ou areia bem suave. O fundo deve ser limpo e fosco para transmitir sensação de exclusividade e pureza.
- **Arcos e Linhas Guia:** Adicione arcos finos e delicados (linhas de contorno) em tom dourado pálido, bronze suave ou bege queimado. Dois arcos simétricos devem curvar-se nas laterais superiores, partindo do topo e se expandindo em direção às bordas da imagem.

### 2. Moldura e Exibição do Produto
- **Moldura Central Oval:** No centro da imagem, posicionada na metade superior, crie uma moldura oval vertical e alongada com **borda dupla fina** em tom dourado pálido ou bronze.
- **Detalhes Geométricos:** Nas interseções externas da moldura oval com os arcos do fundo (laterais e topo), insira pequenos e discretos brilhos geométricos de quatro pontas (estrelas minimalistas) em tom dourado.
- **O Produto:** Exiba a imagem do produto (ex: bolsa, sapato, perfume ou joia) centralizada dentro do quadro oval. A fotografia do produto deve ter iluminação suave, natural e tonalidade limpa e bem destacada.

### 3. Tipografia e Headline
- **Título do Produto:** Logo abaixo da moldura oval, insira o NOME DO PRODUTO INFORMADO PELO USUÁRIO (ex: "Bolsa Serena") em tamanho destaque. Utilize uma tipografia serifada clássica, sofisticada e itálica (estilo Bodoni, Playfair Display, Didot ou Cormorant Garamond) na cor dourado escuro, bronze ou marrom elegante para alto contraste e sofisticação.
- **Subtítulo/Conceito:** Logo abaixo do título, adicione um pequeno texto com três palavras conceituais separadas por hífens ou pontos (ex: "Beleza - Elegância - Simplicidade" ou atributos do produto) em tipografia sem serifa leve, em caixa alta/itálica, na cor marrom suave ou bronze.

### 4. Card de Preço e Oferta
- **Card Flutuante:** Na parte inferior centralizada, crie um card retangular com cantos bastante arredondados e borda dupla/fina na cor dourado pálido.
- **Fundo do Card:** O fundo do card deve ser em branco puro ou tom levemente destacado do fundo principal, com uma sombra projetada extremamente sutil para dar efeito flutuante elegante.
- **Conteúdo do Card:**
  - No topo do card, a palavra "APENAS" ou "POR" em texto sem serifa bem pequeno, espaçado e em caixa alta.
  - O valor do preço em tamanho destaque, com o símbolo "R$" menor ao lado esquerdo e os centavos menores no canto superior direito do número principal.
  - A tipografia do preço e do texto no card deve ser geométrica, fina e sofisticada (como Montserrat, Inter ou DM Sans) na cor dourada/bronze ou marrom escuro.

### Regras de Estilo e Consistência
- Mantenha o equilíbrio visual perfeito e um uso abundante de espaço negativo (área livre ao redor dos elementos).
- Evite sombras pesadas, cores pretas puras agressivas, tons extremamente saturados ou tipografia pesada.
- O resultado final deve parecer uma propaganda oficial de revista de alta moda internacional ou boutique editorial *clean*.
`,
  },
  {
    id: "promo-grid-lace-header",
    title: "Mosaico Promocional - Duplo Destaque",
    description: "Layout de promoção com fundo vibrante, topo com padrão delicado de renda, headline em duas camadas sobrepostas e cards brancos de produto.",
    category: "Moda",
    subcategory: "Promoção",
    previewColor: "bg-rose-700 text-white",
    basePrompt: `
Crie um post profissional e de alto impacto para Instagram focado em campanhas promocionais, liquidações ou lançamentos de varejo (moda, lingeries, cosméticos ou moda feminina).

A composição deve harmonizar o visual comercial forte com detalhes delicados e uma estrutura limpa para exibição de dois produtos lado a lado.

### 1. Fundo e Detalhes Decorativos
- **Fundo Principal:** Uma cor sólida e envolvente em tom de rosa-carmim escuro, magenta vibrante, vermelho profundo ou vinho, garantindo uma atmosfera marcante e feminina.
- **Detalhe do Topo:** No topo da arte, adicione uma faixa horizontal com padrão vazado estilizado de renda (lace pattern), arabescos ou recortes geométricos em tom rosa ligeiramente mais claro ou suave, criando uma moldura delicada na borda superior.

### 2. Cabeçalho e Headline (Texto Dinâmico)
- **Título da Campanha (Laranja/Principal):** No centro superior, exiba a chamada principal informada pelo usuário (ex: "BLACK FRIDAY", "OFERTAS DA SEMANA" ou "LIQUIDAÇÃO") em texto gigante, caixa alta e tipografia sem serifa de peso extra-bold / sans-serif pesada na cor branca pura.
- **Subtítulo/Categoria sobreposta:** Logo abaixo (ou ligeiramente sobreposta às letras da chamada principal), insira o nome da categoria ou conceito (ex: "Lingeries", "Coleção", "Acessórios") em tipografia cursiva (script), elegante e fluida, em cor preta sólida, criando um efeito de contraste manual e moderno.

### 3. Cards de Produtos Lado a Lado (Grid Duplo)
- **Dois Cards de Produtos:** Na metade inferior da imagem, posicione dois cards retangulares verticais dispostos lado a lado com espaçamento uniforme entre eles.
- **Estrutura dos Cards:**
  - **Área da Foto (Topo do Card):** Recorte fotográfico do produto/modelo em alta definição com cantos superiores arredondados.
  - **Base do Card (Branca):** Uma faixa retangular com fundo branco puro e cantos inferiores arredondados para abrigar as informações.
- **Conteúdo dos Cards:**
  - Alinhado à esquerda na base branca: O NOME DO PRODUTO informado pelo usuário em tipografia sem serifa na cor rosa-carmim / vermelho (combinando com o fundo).
  - Alinhado à direita na base branca: O PREÇO DO PRODUTO em tom escuro / preto com excelente legibilidade.

### 4. Rodapé Institucional
- Na base inferior centralizada, adicione a identificação da marca ou rede social do cliente (ex: "@grandesite" ou o usuário informado) em tipografia sem serifa, limpa, na cor branca pura.

### Regras de Estilo e Consistência
- Garantir alinhamento perfeito entre os dois cards de produtos.
- A sobreposição do texto em caligrafia sobre o título em caixa alta deve ser perfeitamente legível, mantendo o charme do contraste entre a fonte geométrica pesada e a escrita fluida.
- Evite sombras pesadas, efeitos 3D exagerados ou excesso de elementos decorativos poluídos fora da renda superior.
`,
  },
  {
    id: "fashion-botanical-discount",
    title: "Moda Botânica - Destaque % OFF",
    description: "Layout leve e natural com ilustrações de folhagens em line art, modelo recortada em corpo inteiro e chamada de desconto em destaque.",
    category: "Moda",
    subcategory: "Destaque",
    previewColor: "bg-stone-200 text-stone-800",
    basePrompt: `
Crie um post/story profissional e minimalista para Instagram focado no varejo de moda, vestuário ou acessórios, transmitindo uma estética natural, leve e elegante.

A composição visual deve combinar o recorte completo de uma modelo/produto com ilustrações botânicas delicadas e foco direto na chamada promocional.

### 1. Fundo e Ilustrações Botânicas (Line Art)
- **Fundo Principal:** Uma cor sólida e suave em tom de creme claro, areia, off-white ou marfim fosco.
- **Ilustrações de Apoio:** Nas áreas vazias do fundo (canto superior esquerdo e canto inferior direito), adicione ramos de folhagens e plantas desenhados em estilo line art (contorno fino em vetor). As ilustrações devem ser em tom verde-oliva suave, bege ou sálvia em baixa opacidade, criando textura sem poluir a composição.

### 2. Disposição da Modelo / Produto
- Posicione o recorte em corpo inteiro da modelo (ou do produto principal) alinhado à metade direita do layout.
- A imagem da modelo deve ter recorte perfeito em alta definição e sombras suaves projetadas no chão para garantir realismo e integração ao fundo.

### 3. Chamada Promocional e Tipografia (Coluna da Esquerda)
- **Porcentagem / Headline em Destaque:** No centro-esquerdo, exiba a oferta informada pelo usuário (ex: "10% OFF", "20% OFF" ou "OFERTA ESPACIAL") em tipografia sem serifa, limpa, robusta, em caixa alta e na cor escura (preto suave ou marrom escuro), caso o usuário não informe a porcentagem destacar apenas o título do produto.
- **Tarja de Chamada (CTA secundário):** Logo abaixo da porcentagem, crie uma tarja retangular suave em tom verde-sálvia ou tom pastel correspondente à paleta do produto. Dentro dela, insira o texto curto de apoio ("Confira a seleção agora!" ou chamada informada) em tipografia sem serifa escura.
- **Link do Site:** Logo abaixo da tarja, destaque o endereço do site do cliente (ex: "www.grandesite.com.br" ou link informado) em texto sem serifa, limpo e legível na cor escura.

### 4. Rodapé e Identificação
- Na base inferior esquerda, insira o arroba da rede social (ex: "@grandesite" ou perfil informado).
- Estenda uma linha horizontal fina e minimalista partindo do arroba em direção ao canto direito, passando suavemente por trás dos pés da modelo/produto para ancorar o layout.

### Regras de Estilo e Consistência
- Tipografia estritamente geométrica, moderna e sem serifa (ex: Inter, Montserrat, DM Sans ou SF Pro Display).
- A paleta de cores das ilustrações e da tarja deve harmonizar diretamente com as cores da roupa ou do produto exibido na foto.
- Evite sombras pesadas no texto, gradientes agressivos ou qualquer efeito 3D artificial.
`,
  },
  {
    id: "kids",
    title: "Kids Fashi",
    description: "Colorido, delicado e ideal para produtos infantis.",
    previewColor: "bg-pink-200 text-pink-900 border border-pink-300",
    category: "Moda",
    subcategory: "Moda Infantil",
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

. Logo da empresa.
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

  // ---------------------------------------------------------------
  // PROMOÇÃO
  // ---------------------------------------------------------------

  {
    id: "promo-grid",
    title: "Promoção Grid",
    description: "Mosaico moderno para destacar promoções de vários produtos.",
    previewColor: "bg-red-600 text-white",
    category: "Moda",
    subcategory: "Promoção",
    basePrompt: `
Crie um post promocional moderno utilizando um layout em mosaico (grid), inspirado em campanhas de grandes lojas de moda.

Divida a composição em blocos organizados alternando:

• Fotografias dos produtos
• Blocos tipográficos

Cada bloco deve possuir excelente equilíbrio visual.

As fotografias devem ocupar aproximadamente metade da composição.

Os blocos de texto devem utilizar fundos neutros ou nas cores da identidade visual da marca.

O produto continua sendo o protagonista de cada bloco.

Utilize bastante espaço negativo.

A composição deve transmitir organização e elegância.

Hierarquia tipográfica:

. Logo da empresa.
• Categoria ou coleção em tamanho pequeno.
• Nome do produto em destaque.
• "A partir de" ou texto promocional discreto.
• Preço muito destacado utilizando peso Bold.

Utilize tipografia moderna inspirada em:

- Inter
- Helvetica Neue
- SF Pro
- Manrope

Nunca utilize fontes decorativas.

Utilize no máximo três cores principais.

O layout deve utilizar linhas retas e blocos bem definidos, criando uma aparência semelhante a editoriais de varejo.

Evite:

- sombras exageradas
- efeitos 3D
- brilhos
- gradientes fortes
- excesso de elementos gráficos
- aparência de panfleto

Caso existam vários produtos, organize-os harmonicamente dentro dos blocos fotográficos, respeitando proporções e espaçamento.

A composição deve parecer criada para campanhas de lojas como Renner, C&A, Decathlon, Centauro, Riachuelo ou Zara.
`,
  },

  {
    id: "oferta-unica",
    title: "Oferta Única",
    description: "Tipografia gigante integrada ao produto, ideal para campanhas de moda.",
    previewColor: "bg-zinc-900 text-white",
    category: "Moda",
    subcategory: "Destaque",
    basePrompt: `
Crie um post publicitário moderno inspirado em campanhas premium de moda.

A composição deve utilizar tipografia oversized como elemento principal do design, ocupando grande parte da arte e interagindo visualmente com o produto ou modelo.

O modelo humano utilizando a roupa deve ocupar aproximadamente 50% a 70% da composição, podendo sobrepor parcialmente o texto para criar profundidade.

Utilize fundo sólido ou extremamente minimalista, preferencialmente em tons escuros como preto, grafite ou cinza carvão, mantendo excelente contraste.

A tipografia deve ser extremamente grande, forte e limpa, utilizando apenas fontes sans-serif modernas inspiradas em:

- Helvetica Neue
- Inter
- SF Pro Display
- Manrope
- Geist

Utilize poucas palavras de grande impacto, como o nome da categoria ou do produto.

Crie uma clara hierarquia visual:

. Logo da empresa.
• Palavra principal em tamanho gigante.
• Nome do produto em tamanho médio.
• Preço com destaque.
• Informações secundárias discretas.

Caso exista um preço promocional:

• Exiba o preço antigo riscado.
• Destaque o novo preço em negrito.
• Utilize excelente contraste.

A composição deve utilizar bastante espaço negativo.

Evite qualquer elemento gráfico desnecessário.

Não utilize:

- formas geométricas chamativas
- ícones
- selos promocionais
- brilhos
- gradientes fortes
- sombras exageradas
- efeitos 3D

A tipografia pode ficar parcialmente atrás ou à frente do modelo humano para criar profundidade e aparência editorial.

Utilize no máximo três cores principais.

O resultado deve lembrar campanhas de marcas como:

- Zara
- COS
- Calvin Klein
- HUGO
- Uniqlo
- Fear of God
- Nike

A arte deve transmitir elegância, modernidade e acabamento editorial de alto padrão, parecendo criada por um diretor de arte profissional.
`,
  },

  {
    id: "kids-promo",
    title: "Kids Promo",
    description: "Promoções alegres para lojas de moda infantil.",
    previewColor: "bg-sky-200 text-pink-700 border border-sky-300",
    category: "Moda",
    subcategory: "Moda Infantil",
    basePrompt: `
Crie um post promocional para uma loja de moda infantil.

A composição deve transmitir alegria, conforto, carinho e diversão, mantendo aparência profissional.

Utilize um layout leve, colorido e organizado.

Caso exista um modelo infantil utilizando a roupa, ele deve ocupar aproximadamente metade da composição e transmitir espontaneidade através de uma expressão feliz e natural.

Caso o produto seja apresentado separadamente, organize as peças de forma harmoniosa e organizada.

Utilize fundos claros utilizando azul bebê, rosa suave, verde menta, amarelo pastel ou creme, respeitando sempre a identidade visual da marca.

Inclua formas orgânicas suaves como círculos, ondas ou manchas coloridas para estruturar a composição.

Pequenos elementos ilustrativos podem ser utilizados de forma discreta:

• estrelas
• nuvens
• arco-íris
• corações
• confetes
• traços desenhados à mão

Nunca permita que esses elementos concorram com o produto.

Utilize tipografia arredondada e amigável inspirada em:

- Nunito
- Quicksand
- Fredoka
- DM Sans Rounded

Mantenha excelente legibilidade.

Hierarquia visual:

. Logo da empresa.
• Título promocional grande.
• Descrição pequena.
• Desconto extremamente destacado.
• CTA discreto.

O desconto deve ser um dos elementos de maior impacto visual.

Utilize no máximo quatro cores harmoniosas.

Evite:

- aparência infantil exagerada;
- cliparts antigos;
- WordArt;
- efeitos 3D;
- sombras pesadas;
- excesso de elementos gráficos;
- poluição visual.

A composição deve parecer criada por um designer especializado em marcas infantis modernas.

Inspire-se em campanhas de lojas de moda infantil premium, mantendo acabamento editorial, organização e aparência profissional.
`,
  },

  // ---------------------------------------------------------------
  // DATAS
  // ---------------------------------------------------------------

  {
    id: "dia-das-criancas",
    title: "Dia das Crianças",
    description: "Datas comemorativas com visual alegre e comercial.",
    previewColor: "bg-fuchsia-600 text-white",
    category: "Moda",
    subcategory: "Datas Comemorativas",
    basePrompt: `
Crie um post comercial para uma campanha sazonal ou data comemorativa.

O objetivo é transmitir celebração, emoção e oportunidade de compra, mantendo aparência profissional.

A composição deve destacar claramente o tema da campanha, utilizando elementos gráficos relacionados à ocasião sem competir com o produto.

O produto continua sendo o protagonista principal da arte.

O título da campanha deve possuir grande destaque visual.

Exemplos:

• Dia das Crianças
• Dia das Mães
• Natal
• Black Friday
• Páscoa
• Verão
• Inverno

Os elementos decorativos devem variar conforme o tema da campanha.

Exemplos:

- nuvens
- estrelas
- folhas
- flores
- balões
- presentes
- confetes
- neve
- fitas
- laços
- padrões abstratos

Utilize apenas elementos coerentes com a ocasião.

A paleta de cores deve respeitar a identidade visual da marca, podendo incorporar cores características da campanha quando fizer sentido.

Utilize tipografia moderna, altamente legível e com excelente hierarquia visual.

Hierarquia:

. Logo da empresa.
• Nome da campanha.
• Produto.
• Oferta ou benefício.
• Preço.
• CTA.

O desconto ou benefício deve chamar atenção sem parecer um panfleto.

Utilize espaço negativo suficiente para manter equilíbrio visual.

Evite:

- excesso de elementos decorativos;
- cliparts antigos;
- WordArt;
- excesso de efeitos 3D;
- sombras exageradas;
- poluição visual.

O resultado deve parecer desenvolvido por um designer profissional especializado em campanhas de varejo para redes sociais.
`,
  },
  {
    id: "dia-dos-pais",
    title: "Dia dos Pais",
    description: "Campanha promocional elegante para vendas em datas comemorativas.",
    previewColor: "bg-blue-700 text-white",
    category: "Moda",
    subcategory: "Datas Comemorativas",
    basePrompt: `
Crie um post comercial para uma campanha especial de Dia dos Pais.

A composição deve transmitir carinho, elegância e celebração, incentivando a compra de presentes.

Utilize um layout inspirado em campanhas de grandes marcas de varejo.

O título principal "Dia dos Pais" deve ocupar grande destaque na parte superior da composição.

Logo abaixo, destaque uma mensagem comercial curta, como:

• O presente perfeito para quem sempre esteve ao seu lado.
• Estilo para quem merece o melhor.
• Presenteie quem inspira você todos os dias.

O produto ou modelo utilizando a roupa deve ocupar a maior área visual da arte.

Caso existam vários produtos, organize-os de maneira harmoniosa.

Utilize um enquadramento elegante semelhante a uma fotografia editorial, podendo utilizar molduras discretas inspiradas em fotos impressas ou cartões comemorativos.

Caso exista um modelo humano, ele deve transmitir naturalidade e elegância.

Utilize uma paleta baseada em:

• azul
• branco
• bege
• cinza
• marinho

sempre respeitando as cores da marca.

Inclua elementos gráficos discretos relacionados ao Dia dos Pais, como:

- gravatas
- bigodes minimalistas
- estrelas
- linhas finas
- selos comemorativos

Utilize esses elementos apenas como apoio visual.

Hierarquia:

. Logo da empresa
• Nome da campanha
• Produto
• Oferta
• Preço
• CTA

Caso exista desconto, destaque-o com elegância.

Utilize bastante espaço negativo.

Evite:

- excesso de elementos
- cliparts
- WordArt
- sombras exageradas
- aparência infantil
- excesso de efeitos 3D

A composição deve parecer criada por uma agência especializada em campanhas de varejo premium.

O resultado deve transmitir emoção, confiança e desejo de compra.
`,
  },

  {
    id: "food-promo",
    title: "Food Promo",
    description: "Promocional moderno para restaurantes, pizzarias e delivery.",
    previewColor: "bg-orange-600 text-white",
    category: "Comida",
    subcategory: "Promoção",
    basePrompt: `
Crie um post promocional para um restaurante, pizzaria, hamburgueria ou negócio de alimentação.

O alimento deve ser o protagonista absoluto da composição, ocupando grande parte da arte e despertando desejo imediato.

Utilize fotografia gastronômica premium, com textura extremamente realista, cores naturais e aparência fresca.

Utilize iluminação quente e profissional, destacando brilho, crocância, suculência e detalhes dos ingredientes.

A composição deve transmitir fome, qualidade e desejo de compra.

Utilize uma paleta limpa com duas ou três cores principais, respeitando as cores da marca.

O fundo deve ser minimalista, utilizando formas geométricas simples, padrões discretos ou palavras em baixa opacidade para criar profundidade sem competir com o alimento.

O nome do produto deve possuir grande destaque utilizando tipografia sans-serif moderna inspirada em Inter, Helvetica Neue, SF Pro Display ou Manrope.

O preço deve aparecer em um bloco arredondado de destaque, com excelente contraste e alta legibilidade.

O CTA deve ser curto e objetivo, apresentado em um botão discreto e moderno.

Organize a composição seguindo esta hierarquia:

. Logo da empresa
• Nome do produto (grande destaque)
• Imagem do alimento
• Preço
• CTA

Utilize bastante espaço negativo para manter o layout organizado.

Evite excesso de elementos decorativos.

Evite cliparts, ilustrações exageradas, sombras pesadas, efeitos 3D, brilhos artificiais ou aparência de panfleto.

A comida deve parecer recém-preparada, extremamente apetitosa e digna de campanhas publicitárias profissionais.

O resultado final deve lembrar campanhas modernas de redes de alimentação premium e delivery, transmitindo qualidade, sabor e acabamento profissional para Instagram.
`,
  },

  {
    id: "bakery-spotlight",
    title: "Padaria Artesanal (Fundo Escuro)",
    description: "Produto em destaque com visual acolhedor, artesanal e fundo em tons de vermelho escuro.",
    category: "Comida",
    subcategory: "Destaque",
    previewColor: "bg-red-950 text-cream",
    basePrompt: `
Crie um post profissional para Instagram destacando um único produto de padaria, cafeteria ou confeitaria.

O objetivo é despertar sensação de aconchego, qualidade artesanal e desejo imediato, utilizando uma estética sofisticada de fundo escuro.

O alimento deve ser o protagonista absoluto da composição, ocupando aproximadamente 50% a 70% da arte.

O produto deve permanecer completamente fiel à fotografia original.

Nunca altere:
- formato
- cor natural
- textura
- recheios
- cobertura
- embalagem
- ingredientes
- proporções

Utilize iluminação quente, direcional e suave (estilo 'claro-escuro' ou 'moody'), que faça o produto se destacar contra o fundo escuro, semelhante à iluminação focal de uma cafeteria premium.

Valorize detalhes como:
- crocância
- maciez
- brilho natural
- textura da massa
- recheios
- cobertura
- aparência recém-saída do forno

A composição deve transmitir frescor e qualidade.

### Paleta de Cores e Fundo (Ajuste Principal)

**O fundo da arte deve ser, preferencialmente, de uma cor escura e rica, baseada em tons de vermelho profundo, como vinho, bordô, carmim escuro ou terracota queimada.**

Para garantir consistência e equilíbrio visual:
1.  Utilize variações sutis e texturas discretas (como linho escuro, concreto pigmentado ou madeira carbonizada) dentro dessa gama de vermelho escuro para dar profundidade ao fundo.
2.  **O texto (headline, descrição, informações) deve utilizar cores de alto contraste e tons quentes e suaves, como creme, off-white, bege claro ou dourado pálido, para garantir leitura perfeita e sofisticação.** Evite branco puro e frio.
3.  Utilize cores de acento inspiradas nos ingredientes (caramelo, chocolate, trigo) apenas em detalhes mínimos.

O fundo deve ser minimalista e nunca deve disputar atenção com o alimento. Utilize formas orgânicas muito suaves em tons ligeiramente mais claros ou mais escuros que o fundo principal para criar movimento.

### Tipografia e Elementos

Crie uma headline elegante utilizando o texto informado pelo usuário.

A headline deve transmitir sensação de produto fresco e artesanal através da hierarquia tipográfica, utilizando as cores de contraste claras definidas na paleta (creme/off-white), sem utilizar efeitos exagerados.

Caso exista uma descrição do produto, apresente-a em um pequeno card discreto próximo ao alimento. Este card pode ter um fundo levemente mais claro que o fundo principal (ex: um marrom-avermelhado) com texto claro, ou ser apenas texto sobre o fundo.

O preço deve aparecer em um card moderno com cantos arredondados, excelente contraste e leitura imediata, utilizando a paleta de contraste (ex: card creme com texto escuro, ou card escuro com borda e texto claros), sem ocupar mais destaque do que o próprio produto.

O CTA deve ser curto, objetivo e integrado naturalmente à composição.

Organize os elementos seguindo esta hierarquia:
• Logo da empresa
• Headline
• Produto
• Pequena descrição
• Preço
• CTA
• Informações da empresa

Utilize bastante espaço negativo.

Mantenha excelente equilíbrio visual.

Utilize apenas tipografia moderna inspirada em:
- Inter
- Helvetica Neue
- SF Pro Display
- Manrope
- DM Sans

Utilize no máximo duas famílias tipográficas.

Evite:
- cliparts
- ilustrações
- efeitos 3D exagerados
- brilhos artificiais
- excesso de texturas
- sombras pesadas
- aparência de panfleto
- WordArt
- excesso de elementos decorativos

A arte deve transmitir:
• aconchego
• frescor
• tradição
• qualidade artesanal
• elegância sofisticada (premium)
• organização
• confiança

O resultado final deve lembrar campanhas profissionais e 'moody' de padarias e cafeterias modernas, com acabamento premium, excelente hierarquia visual e aparência criada manualmente por um designer experiente.
`,
  },
  {
    id: "retail-bakery-offers",
    title: "Encarte de Ofertas Padaria (Dinâmico)",
    description: "Layout de encarte com selo de destaque e distribuição inteligente de produtos conforme a quantidade (2, 3 ou muitos itens).",
    category: "Comida",
    subcategory: "Promoção",
    previewColor: "bg-orange-600 text-white",
    basePrompt: `
Crie um encarte profissional de ofertas de varejo voltado para Padaria e Supermercado, focado em alta conversão e leitura imediata.

A composição visual deve ser dividida claramente em três seções verticais (Topo, Corpo de Ofertas e Rodapé).

### 1. Topo e Bloco de Destaque (Headline)
- O topo deve ter um fundo vibrante e iluminado em tons de laranja, fogo ou luz quente de forno.
- **Elemento Central Superior:** Um grande selo ou brasão estilizado em formato de bolacha/biscoito texturizado com bordas arredondadas e volumosas.
- Dentro deste selo, aplique um título robusto com a frase "OFERTAS DO DIA". O texto deve ter acabamento premium brilhante (estilo dourado escovado, bronze ou rose gold) com sombras realistas projetadas sobre o selo.
- Inclua um ícone minimalista e elegante de um pão fumegante logo acima do texto principal, dentro do selo.

### 2. Corpo do Encarte (Distribuição Adaptável de Produtos)
- O fundo desta seção deve simular uma textura sutil de papel kraft claro, bege ou off-white texturizado, criando uma separação nítida e limpa em relação ao topo.
- Uma divisória orgânica (como papel rasgado ou ondulação texturizada) deve separar visualmente o topo laranja do corpo claro.
- **Distribuição dos Produtos (Adaptar dinamicamente ao número de itens):**
  - **Poucos Produtos (2 a 3 itens):**
    - Se forem **2 produtos**: Alinhe-os lado a lado em 2 colunas bem espaçadas OU organize-os na vertical (um em cima do outro com amplo destaque visual). Maximize o tamanho das imagens dos produtos e use preços em escala super monumental.
    - Se forem **3 produtos**: Organize-os em 3 colunas lado a lado OU coloque 1 produto principal centralizado no topo com maior destaque e 2 produtos secundários lado a lado logo abaixo.
    - Mantenha excelente área de respiro e margins generosas entre os elementos.
  - **Muitos Produtos (4 ou mais itens):**
    - Organize os produtos em uma grade limpa, simétrica e alinhada (ex: matriz de 2x2, 3x2 ou linhas superiores de destaque com 3 itens e inferiores com 4 itens menores).
- Cada bloco de produto deve conter obrigatoriamente:
  - Imagem do produto em alta definição com fundo transparente (recorte perfeito).
  - Nome do produto centralizado logo abaixo da imagem em tipografia preta, limpa e sem serifa.
  - Preço em tamanho gigante e negrito com a moeda "R$" menor ao lado. Use cores de alto impacto para o preço (como vermelho vivo ou roxo escuro).
- Adicione detalhes nas laterais do encarte como pequenas sequências de círculos vermelhos pontilhados (bullet points decorativos de varejo) para emoldurar a área de ofertas.

### 3. Rodapé Institucional
- Uma faixa sólida e escura (marrom escuro ou preto) na base total da imagem para ancorar o design.
- O texto no rodapé deve ser em branco nítido, exibindo ícones modernos e minimalistas de localização (marcador de mapa) e contato (ícone do WhatsApp).
- Alinhamento horizontal perfeito para o instagram e o número de telefone.

### Estilo Visual e Tipografia
- Mantenha um equilíbrio perfeito entre o visual comercial agressivo de varejo e um acabamento limpo e profissional.
- Tipografia secundária para textos e preços: Use fontes geométricas modernas e de alta legibilidade como Montserrat, Inter ou Arial Black para os números.
- Evite sombras excessivamente borradas fora do título 3D, elementos desalinhados ou poluição visual que dificulte a leitura dos preços.
`,
  },
  {
    id: "bakery-red-impact",
    title: "Impacto Vermelho - Salgados e Confeitaria",
    description: "Design de alto contraste com fundo vermelho fechado, faixas dinâmicas em curvas brancas e selo de preço em destaque.",
    category: "Comida",
    subcategory: "Destaque",
    previewColor: "bg-red-700 text-white",
    basePrompt: `
Crie um post profissional e de alto impacto para Instagram focado no varejo de alimentação (padarias, lanchonetes ou docerias).

A composição visual deve ser minimalista, elegante e focar no altíssimo contraste entre um fundo vermelho profundo e elementos gráficos brancos.

### 1. Fundo e Elementos Gráficos
- **Fundo Principal:** Uma cor sólida e uniforme em tom de vermelho escuro fechado (como carmim, escarlate profundo ou rubi). O fundo deve ser limpo, sem gradientes ou texturas pesadas.
- **Faixas Dinâmicas:** Adicione faixas brancas puras em formatos de ondas orgânicas e fluidas. Uma faixa larga e curva deve cruzar diagonalmente a metade inferior da imagem. No canto superior esquerdo, inclua linhas curvas abstratas e finas em branco para equilibrar a composição.
- **Aba do Logo:** No topo centralizado, crie uma aba ou badge branco totalmente limpo e VAZIO com a base arredondada (estilo U invertido) que desce suavemente a partir da borda superior. ATENÇÃO CRÍTICA: NUNCA escreva textos, palavras ou frases fictícias como "sua marca aqui", "sua logo aqui", "logo" ou qualquer outro texto dentro ou ao redor desta aba. A aba deve permanecer 100% lisa, limpa e completamente em branco, reservando esse espaço livre para a inserção posterior da marca.

### 2. Produto e Headline Central
- **O Produto:** Posicione o alimento (ex: salgados, sanduíches ou doces) centralizado no meio da imagem. O produto deve estar disposto sobre uma tábua de madeira escura ou base rústica premium, flutuando sobre o fundo com uma sombra projetada suave e realista para dar profundidade.
- **Headline:** Logo acima do produto, centralize o título principal. Utilize uma tipografia cursiva (script), fluida, moderna e elegante em cor branca pura, transmitindo dinamismo e exclusividade.

### 3. Selo de Preço e Rodapé (CTA)
- **Selo de Preço:** Crie um badge circular branco com bordas onduladas/serrilhadas (estilo carimbo ou adesivo de oferta). Posicione-o ligeiramente sobreposto ao lado direito do produto. O texto interno deve ser vermelho (no mesmo tom do fundo), com o número do preço principal em tamanho gigante e negrito, acompanhado da palavra "cada" ou "unidade" menor abaixo.
- **Rodapé de Conversão:** A faixa branca curva inferior serve de base para as informações de contato. O texto de chamada ("Faça seu pedido") e o número de telefone com o respectivo DDD devem ser renderizados em tipografia sem serifa, limpa, na cor vermelha, acompanhados de um ícone minimalista de telefone/WhatsApp. Uma última onda vermelha fecha a extremidade inferior da arte.

### Regras de Estilo e Consistência
- Mantenha um uso rigoroso de espaço negativo para que a arte respire e mantenha o aspecto premium.
- Evite qualquer tipo de efeito 3D pesado no texto, brilhos artificiais, texturas de parede ou elementos que poluam o visual.
- A tipografia secundária (preço e rodapé) deve ser estritamente geométrica e moderna (ex: Inter, Montserrat ou DM Sans).
`,
  },
  {
    id: "bakery-split-diagonal",
    title: "Divisão Diagonal - Encomendas e Festas",
    description: "Design moderno com divisão diagonal assimétrica, blocos de texto sólidos em vermelho escuro e foco macro no produto.",
    category: "Comida",
    subcategory: "Destaque",
    previewColor: "bg-red-800 text-stone-100",
    basePrompt: `
Crie um post profissional para Instagram com composição geométrica assimétrica e corte diagonal, ideal para divulgação de encomendas, festas ou eventos.

O design deve ser dividido de forma diagonal, criando uma área limpa para informações e uma área de alto impacto visual para o produto.

### 1. Estrutura e Divisão do Layout
- **Divisão Diagonal:** Divida a arte diagonalmente de forma que o produto (lado direito) ocupe aproximadamente 60% a 70% do espaço, enquanto a área de informações (lado esquerdo) ocupe o restante. A linha de corte deve ser nítida e bem definida.
- **Área de Texto (Lado Esquerdo):** O fundo desta seção deve ser uma cor off-white, creme ou branco quente muito limpo, garantindo um contraste excelente e um respiro visual elegante. No canto inferior esquerdo, adicione um detalhe minimalista sutil (como uma borda ou detalhe curvo em tom caramelo ou laranja suave).
- **Área do Produto (Lado Direito):** Exiba o produto (ex: coxinas, salgadinhos de festa ou doces) em um plano de detalhe macro em alta definição. O alimento preenche completamente o lado direito do layout, estendendo-se até as bordas da imagem.

### 2. Tipografia, Blocos de Texto e Headline
- **Headline em Blocos Dinâmicos:** No canto superior esquerdo, insira o TÍTULO INFORMADO PELO USUÁRIO utilizando blocos retangulares sólidos de fundo vermelho escuro (tom de vinho ou carmim). O texto dentro desses blocos deve ser branco nítido, em caixa alta e baixa, alinhado à esquerda. Use a palavra-chave principal do produto em destaque com peso negrito (bold) e o restante com peso regular. Os blocos retangulares vermelhos devem se estender levemente para fora da área branca, sobrepondo a imagem de fundo de forma moderna.
- **Texto de Apoio / Chamada:** Logo abaixo da headline, na área clara, insira as informações de preço ou condições informadas pelo usuário ("Faça sua encomenda", "A partir de R$..."). Use tipografia sem serifa, limpa, com cores alternando entre o vermelho escuro (para palavras de destaque) e o marrom escuro/preto para o restante.
### 3. Rodapé e Elementos de Contato
- **Informações de Contato:** Na parte inferior da área clara, apresente os dados de contato (telefone com DDD e arroba da rede social) empilhados verticalmente. O texto deve utilizar a mesma cor vermelha escura do layout, de forma limpa, direta e legível.
- **Elemento Decorativo:** Adicione um pequeno e discreto ícone geométrico (como uma estrela de quatro pontas ou brilho minimalista) em vermelho escuro entre o bloco de preço e as informações de contato para servir como elemento de respiro e transição.

### Regras de Estilo e Consistência
- Mantenha uma tipografia estritamente moderna, geométrica e sem serifa para todo o layout (como Inter, Helvetica Neue ou DM Sans).
- Evite o uso de qualquer efeito 3D, sombras pesadas sob o texto, degrades artificiais ou elementos decorativos poluídos. O impacto deve vir puramente da geometria do layout e do contraste de cores.
`,
  },
  {
    id: "gourmet-cakes-showcase",
    title: "Showcase Gourmet de Bolos (Desejo & Ofertas)",
    description: "Layout minimalista e elegante focado em apetite visual para bolos caseiros e artesanais, adaptável para campanhas conceituais ou com destaque de preços.",
    category: "Confeitaria",
    subcategory: "Promocional / Desejo",
    previewColor: "bg-amber-100 text-amber-900",
    basePrompt: `
Crie uma peça publicitária de alta gastronomia focada em Bolos Caseiros e Confeitaria Artesanal, projetada para despertar desejo imediato e dar água na boca.

A composição deve ter uma estética sofisticada, limpa, iluminada e com foco total na textura do produto.

### 1. Fundo e Atmosfera Visual
- **Fundo:** Gradiente suave e quente em tons de bege claro, creme, baunilha ou champanhe.
- **Tipografia de Fundo (Watermark):** Repita a palavra principal (ex: "Bolos", "Cakes" ou o sabor principal) várias vezes na vertical, em uma fonte sem serifa elegante, com opacidade super baixa (tom sobre tom), criando uma textura sutil de marca d'água ao fundo.
- **Iluminação:** Luz suave de estúdio vinda da lateral superior, projetando sombras macias e realistas do bolo sobre a superfície.

### 2. Elemento Central (Produto em Alta Definição)
- Imagem principal de uma fatia ou de um bolo inteiro artesanal (ex: bolo vulcão, bolo de cenoura com cobertura cremosa, bolo de chocolate trufado ou red velvet).
- O produto deve estar posicionado no centro-inferior com um ângulo ligeiramente inclinado (visão em 3/4), em altíssima resolução, destacando o brilho da cobertura e a maciez da massa.
- **Efeito de Movimento/Dinamismo:** Adicione pequenos elementos voando/flutuando suavemente ao redor do bolo (ex: gotas de chocolate, morangos frescos picados, farelos de bolo, nozes ou raspas de chocolate) com leve desfoque de movimento (*motion blur*).

### 3. Headline e Chamada (Adaptação por Objetivo)
- Localizada no canto superior esquerdo ou centralizada no topo, usando tipografia moderna e legível.
- **SE FOR Foco em Desejo (Conceitual/Institucional):**
  - Use frases envolventes como "Delicie-se com nossos bolos caseiros!", "Sabor de infância em cada fatia" ou "Um toque de doçura no seu dia".
  - Destaque as palavras-chave (ex: **bolos caseiros**, **fatia**, **vulcão**) em negrito e com uma cor quente e contrastante (como chocolate amargo, vinho ou terracota).
- **SE FOR Foco em Valores/Oferta (Promocional):**
  - Mantenha a chamada apetitosa no topo (ex: "Bolo Vulcão de Chocolate").
  - Adicione um selo ou tag de preço flutuante e elegante próximo ao bolo (ex: um círculo delicado ou etiqueta minimalista com "Por apenas R$ XX,XX" ou "A partir de R$ XX,XX"). O preço deve ter excelente visibilidade, mas mantendo a estética sofisticada, sem poluir a imagem.

### 4. Rodapé Integrado (Barra de Contato)
- Na base da imagem, inclua uma barra flutuante em formato de pílula (*pill shape*) com cantos totalmente arredondados e cor escura contrastante (como marrom escuro, chocolate amargo ou tom terroso).
- Dentro do rodapé, distribua horizontalmente e de forma bem espaçada:
  - Espaço reservado para o LOGO da confeitaria (em branco).
  - Ícone discreto do WhatsApp com o número "(00) 00000-0000".
  - Ícone de redes sociais com a chamada "Siga-nos nas redes sociais: /seuperfil".

### Estilo e Acabamento
- Estilo limpo, moderno e apetitoso.
- Evite excesso de elementos visuais ou poluição de polígonos/faixas promocionais agressivas de supermercado. O foco é fazer o cliente desejar o bolo ao primeiro olhar.
`,
  },

  //   {
  //     id: "quick-offer",
  //     title: "Oferta Rápida",
  //     description: "Ideal para supermercados, distribuidoras e lojas de varejo.",
  //     previewColor: "bg-blue-600 text-white",
  //     basePrompt: `
  // Crie um post comercial simples, direto e altamente legível para divulgação rápida de ofertas no varejo.

  // O objetivo principal é comunicar imediatamente qual é o produto e seu preço.

  // O produto deve ocupar entre 50% e 70% da composição, permanecendo totalmente fiel à embalagem original.

  // Utilize um fundo sólido ou com gradiente muito discreto utilizando predominantemente as cores da marca.

  // O nome do produto deve ficar em destaque na parte superior utilizando tipografia sans-serif moderna, forte e altamente legível.

  // O preço deve ser o elemento visual de maior destaque da arte.

  // Crie um bloco de preço utilizando alto contraste e cantos arredondados.

  // Organize a composição seguindo esta hierarquia:

  // • Nome do produto
  // • Produto
  // • Preço
  // • Unidade ou informações complementares

  // Utilize poucos elementos gráficos.

  // Priorize velocidade de leitura.

  // Evite texturas complexas.

  // Evite elementos decorativos desnecessários.

  // Evite sombras exageradas.

  // Evite efeitos 3D.

  // Evite aparência de panfleto antigo.

  // Utilize no máximo três cores principais.

  // O resultado deve lembrar materiais promocionais modernos utilizados por supermercados, atacados e distribuidoras, transmitindo organização, clareza e excelente legibilidade.
  // `,
  //   },
  {
    id: "quick-offer",
    title: "Oferta Rápida",
    description: "Layout clean e moderno para divulgação rápida de produtos.",
    category: "Varejo",
    subcategory: "Promoção",
    previewColor: "bg-sky-600 text-white",
    basePrompt: `
Crie um post comercial moderno e minimalista para divulgação rápida de um único produto.

O objetivo é apresentar o produto de forma limpa, organizada e altamente profissional, priorizando clareza e facilidade de leitura.

O produto deve ser o protagonista absoluto da composição, ocupando aproximadamente 50% a 70% da arte.

O produto deve permanecer completamente fiel à imagem original, sem alterar embalagem, formato, logotipo, cores ou proporções.

Utilize fundo moderno composto por uma única cor predominante da identidade visual da marca, com gradientes suaves e formas orgânicas ou curvas grandes para criar profundidade.

Evite fundos complexos.

Evite texturas exageradas.

Utilize um card flutuante arredondado para apresentar:

• Nome do produto
• Pequena descrição (quando existir)
• Preço

O card deve possuir:

• cantos bastante arredondados
• sombra extremamente suave
• visual clean
• excelente contraste

Posicione o card parcialmente sobre o produto quando fizer sentido, mantendo excelente equilíbrio visual.

Organize a composição seguindo esta hierarquia:
1. Logo da marca.
2. Produto em grande destaque.
3. Card contendo nome e preço.
4. Instagram ou contato de telefone.

Utilize apenas elementos gráficos simples como:

• círculos
• curvas
• formas orgânicas
• gradientes suaves

Utilize bastante espaço negativo.

Evite excesso de elementos decorativos.

Evite selos promocionais.

Evite explosões de desconto.

Evite ícones chamativos.

Evite aparência de panfleto.

Utilize tipografia moderna inspirada em:

- Inter
- SF Pro Display
- Helvetica Neue
- Manrope
- DM Sans

Utilize no máximo duas famílias tipográficas.

O preço deve possuir bom destaque, porém integrado ao card, sem dominar toda a composição.

O resultado deve lembrar materiais produzidos por designers profissionais para distribuidoras, lojas de embalagens, produtos de limpeza, utilidades domésticas, atacados e pequenos varejistas modernos.

A arte deve transmitir:

• organização
• confiança
• profissionalismo
• simplicidade
• rapidez
• excelente acabamento
`,
  },
  {
    id: "retail-impact",
    title: "Impacto Comercial",
    description: "Promoções de alto impacto para supermercados, atacados e varejo.",
    category: "Varejo",
    subcategory: "Destaque",
    previewColor: "bg-blue-700 text-white",
    basePrompt: `
Crie um post promocional de alto impacto para varejo, supermercados, distribuidoras e lojas de utilidades.

O objetivo é chamar atenção imediatamente para uma grande oferta sem perder organização e legibilidade.

O produto deve permanecer totalmente fiel à embalagem original e ocupar aproximadamente 40% a 60% da composição.

Utilize uma composição dinâmica inspirada em campanhas promocionais de grandes redes varejistas.

O fundo deve utilizar gradientes modernos, formas geométricas, brilhos sutis, linhas de movimento e elementos gráficos que transmitam energia e oportunidade.

Crie um grande título promocional utilizando frases como área de destaque visual (utilizando apenas o texto fornecido pelo usuário ou espaço reservado para ele).

O preço deve ser extremamente destacado através de um selo circular, medalhão ou bloco moderno com alto contraste.

Organize a composição seguindo esta hierarquia:

• Título promocional
• Produto
• Preço
• Descrição do produto
• CTA ou informação adicional
• Informações da loja

Utilize profundidade através de sombras suaves e sobreposição de elementos.

Utilize ícones simples apenas quando ajudarem a reforçar a promoção.

As cores devem seguir predominantemente a identidade visual da marca, utilizando no máximo três cores principais.

O layout deve transmitir sensação de:

- grande oferta
- economia
- confiança
- promoção limitada
- varejo moderno

Evite aparência poluída.

Evite excesso de efeitos 3D exagerados.

Evite cliparts antigos.

Evite WordArt.

Evite elementos infantis.

Apesar do visual impactante, mantenha excelente organização, alinhamento e legibilidade.

O resultado deve lembrar campanhas promocionais modernas de grandes supermercados, atacadistas e distribuidores, mantendo aparência profissional e comercial.
`,
  },
  {
    id: "grocery-color-block-spotlight",
    title: "Hortifrúti / Varejo - Color Block e Destaque",
    description: "Design vibrante no estilo color block com sobreposição de painéis geométricos, integração natural do produto sem cortes abruptos e preço em destaque.",
    category: "Varejo",
    subcategory: "Destaque",
    previewColor: "bg-blue-600 text-yellow-300",
    basePrompt: `
Crie um post/story profissional e vibrante para varejo de supermercado, hortifrúti, quitanda ou feira de ofertas, utilizando a técnica de 'Color Blocking' (blocos de cores sólidas e contrastantes).

A composição deve focar na legibilidade imediata, dinamismo visual e na apresentação harmoniosa do produto, garantindo que o volume das frutas/produtos fique perfeitamente integrado ao layout sem cortes retos ou artificiais na base.

### 1. Fundo e Estrutura Geométrica (Color Block)
- **Fundo Base:** Dividido em três áreas de cores vibrantes e sólidas:
  - **Fundo Laranja:** Preenche a área superior e lateral.
  - **Onda Amarela (Rodapé):** Uma forma fluida e curva em amarelo vibrante que preenche toda a extremidade inferior do layout, servindo como base sólida para ancorar o produto e as informações de contato.
- **Painel Superior (Azul Royal):** No canto superior esquerdo, insira um retângulo vertical grande em azul royal com cantos arredondados (aproximadamente 55% a 60% da altura da imagem) para abrigar a logo e a headline principal.
- **Card de Preço (Creme/Off-white):** No canto médio-direito, sobrepondo ligeiramente o painel azul e a onda amarela, crie um card retangular vertical em tom creme/off-white com cantos arredondados e sombra projetada suave.

### 2. Cabeçalho e Identidade Visual (Painel Azul)
- **Logo da Marca:** No topo superior centralizado/esquerdo do bloco azul, insira o logotipo da empresa na cor branca pura.
- **Headline em Destaque:** Logo abaixo da logo, exiba a chamada principal (ex: "OFERTA DO DIA", "PROMOÇÃO DA SEMANA" ou título informado pelo usuário) em caixa alta, tipografia condensada e ultra-bold (peso extra pesado) na cor creme/off-white.

### 3. Exibição do Produto e Integração na Base (Ajuste de Composição)
- **Disposição e Ancoragem do Produto:**
  - Posicione o produto/conjunto de produtos informado pelo usuário (ex: cocos, bananas, maçãs, melancias) centralizado na composição.
  - **Tratamento da Base (Evitando Cortes Abruptos):** A base da imagem do produto deve descansar de forma natural e realista sobre a curva da onda amarela do rodapé.
  - Aplique uma **sombra de contato projetada suave e realista (drop shadow/ambient occlusion)** na cor escura/marrom logo abaixo da pilha de produtos na transição para o fundo amarelo. Isso evita que a imagem pareça flutuar ou ser cortada reto.
  - Caso o produto venha em um cacho, pilha ou cesto amplo, certifique-se de que a foto termine dentro do limite da curva amarela ou que fique posicionado estrategicamente em uma camada (layer) que passe por trás do card de preço creme, mantendo os contornos naturais das frutas visíveis na base.

### 4. Hierarquia de Preço (Card Creme)
- **Nome do Produto:** No canto superior do card creme (acima do preço), insira o NOME DO PRODUTO INFORMADO PELO USUÁRIO em tipografia condensada, negrito e na cor azul royal.
- **Preço:**
  - Logo abaixo do nome, exiba o valor da oferta em tamanho gigante e negrito na cor azul royal.
  - O símbolo "R$" fica alinhado à esquerda do número principal em tamanho menor.
  - A unidade de medida (ex: "KG", "UN" ou "CX") fica posicionada abaixo dos centavos em caixa alta.

### 5. Rodapé e Avisos Institucionais
- **Aviso Legal:** No canto inferior esquerdo (sobre o rodapé amarelo), adicione um pequeno texto legal (ex: "Ofertas válidas somente no dia de hoje ou enquanto durarem o estoque") em tipografia sem serifa limpa e cor escura.
- **Contatos da Empresa:** Alinhado à direita no rodapé amarelo, exiba os ícones e dados de contato (WhatsApp e Instagram) em texto limpo e legível na cor azul escura.

### Regras de Estilo e Consistência
- Utilizar apenas tipografia moderna, condensada e geométrica (como Bebas Neue, Impact ou Oswald para chamadas; e Montserrat/Inter para dados secundários).
- Garantir acabamento fotográfico natural na base dos produtos: nunca permitir cortes secos/retos visíveis. As frutas devem parecer apoiadas sobre o fundo amarelo com sombreamento natural.
`,
  },
  {
    id: "grocery-tabloid-grid",
    title: "Encarte Digital - Mosaico de Ofertas (Grid 2x3)",
    description: "Layout de encarte comercial com cabeçalho de destaque, carrinho 3D, grade de 6 produtos em duas colunas e etiquetas de preço em pílula amarela.",
    category: "Varejo",
    subcategory: "Promoção",
    previewColor: "bg-orange-500 text-blue-900",
    basePrompt: `
Crie um encarte/tabloide digital profissional e dinâmico para varejo de supermercado, açougue, hortifrúti ou distribuidora, focado na apresentação de múltiplos produtos com altíssima clareza visual.

A composição utiliza a técnica de 'Color Block' comercial e divide o espaço em um cabeçalho chamativo e um corpo principal em duas colunas organizadas.

### 1. Fundo e Grafismo (Color Block)
- **Fundo de Base:** Fundo vibrante dividido geometricamente em dois blocos principais:
  - **Topo Laranja:** Preenche toda a área superior da imagem, criando um ambiente quente e promocional.
  - **Fundo Azul Royal:** Surge em recortes diagonais/curvos nas laterais e base inferior para ancorar o layout.
- **Painel de Ofertas (Creme/Off-white):** No centro da arte, insira um grande painel vertical em tom creme suave ou off-white claro com cantos bastante arredondados, servindo de base para a grade de produtos.

### 2. Cabeçalho Promocional e Ilustração 3D
- **Logotipo e Validade:**
  - Canto superior esquerdo: Logo do mercado/empresa em cor branca pura acompanhado de um ícone minimalista de carrinho.
- **Headline em Destaque:** No centro do bloco laranja, exiba o TÍTULO DA CAMPANHA informado pelo usuário (ex: "SEMANA DE OFERTAS", "OFERTAÇO", "FEIRÃO DO MÊS") em duas linhas:
  - Primeira linha em caixa alta, fonte sem serifa média em tom creme.
  - Segunda linha em tamanho gigante, caixa alta, fonte condensada ultra-bold em cor branca nítida.
- **Ilustração 3D de Apoio:** No canto direito do cabeçalho, adicione uma ilustração 3D realista de um carrinho de compras cheio de frutas e vegetais coloridos, com uma seta amarela desenhada à mão apontando para as ofertas.
- **Banner de Contato (Faixa Azul):** Logo acima do painel de produtos, insira uma faixa retangular azul royal com cantos arredondados contendo a frase "Adicione nosso número e receba nossas ofertas diárias" e o número do WhatsApp em destaque com ícone.

### 3. Grade de Produtos em Duas Colunas (Grid 2x3)
- Organize os produtos informados pelo usuário em **duas colunas verticais perfeitamente alinhadas** (até 6 itens no total):
  - **Cada item da grade deve conter:**
    1. **Nome do Produto:** No topo do item, centralizado, em tipografia sem serifa de peso negrito na cor azul royal.
    2. **Imagem do Produto:** Fotografia recortada em alta definição, centralizada (ex: carnes, laticínios, bebidas ou grãos) com sombra projetada suave na base.
    3. **Selo de Preço (Estilo Pílula):** Um card retangular ovalado (estilo pílula) em tom amarelo vibrante logo abaixo do produto.
       - Dentro da pílula amarela: O preço em tom azul royal escuro. O "R$" alinhado à esquerda, o valor principal em tamanho grande/bold e os centavos empilhados sobre a unidade de medida (ex: "KG", "UN", "DZ").

### 4. Rodapé e Aviso Institucional
- Na base inferior do encarte, sobre a faixa azul, adicione uma barra retangular de aviso (ex: "Ao fazer o pedido, consulte nossa disponibilidade de entrega" ou aviso informado pelo usuário) em texto azul escuro sobre fundo amarelo claro ou em texto branco limpo.

### Regras de Estilo e Consistência
- Tipografia do título: Fontes impactantes e condensadas (como Bebas Neue, Impact, Anton ou Montserrat Extra Bold).
- Tipografia das ofertas: Fontes geométricas limpas e legíveis (como Inter, SF Pro Display ou DM Sans).
- Alinhamento rigoroso dos 6 blocos de produtos para garantir a sensação de encarte impresso profissional.
- Mantenha alto contraste: textos escuros (azul royal) sobre os fundos claros (creme e amarelo pílula).
`,
  },
  {
    id: "flash-offer-carnivora",
    title: "Oferta Relâmpago - Varejo Agressivo",
    description: "Layout de alto impacto para ofertas relâmpago com título 3D metálico, produto centralizado entre chamas, sem tag de desconto e com preço gigante.",
    category: "Varejo",
    subcategory: "Destaque",
    previewColor: "bg-red-700 text-amber-100",
    basePrompt: `
Crie um post/story profissional para Instagram focado em ofertas relâmpago, liquidações expressas ou destaques de alta conversão para varejo (açougue, churrasco, hortifrúti ou supermercado).

A composição deve ter energia intensa, dividida entre um topo promocional vibrante e uma base limpa de excelente leitura.

### 1. Fundo e Estrutura do Layout
- **Divisão do Fundo:**
  - **Topo Promocional (Vermelho/Preto):** O terço superior deve ter um bloco com cantos arredondados na cor vermelho escuro vibrante, acompanhado de painéis pretos e elementos circulares 3D ao fundo (estilo autofalante ou moldura tecnológica), criando um ambiente de urgência e evento especial.
  - **Base do Layout (Creme/Off-white):** A metade inferior deve ser em tom creme suave, bege claro ou off-white fosco para garantir contraste absoluto com o produto e os textos de preço.

### 2. Cabeçalho com Título 3D Metálico
- No centro do bloco superior, crie a headline principal informada pelo usuário (ex: "OFERTA RELÂMPAGO", "DESCONTO IMPERDÍVEL" ou título informado).
- **Estilo Tipográfico do Título:**
  - "OFERTA" em texto pequeno, caixa alta, em tom vermelho/laranja sobre o selo.
  - O texto principal (ex: "RELÂMPAGO") renderizado em **letras 3D cromadas/prateadas volumosas**, com reflexos metálicos realistas, bordas chanfradas e sombra projetada sobre o produto.

### 3. Exibição do Produto e Elementos de Fogo
- **Produto em Destaque:** Posicione o produto informado pelo usuário (ex: peça de carne, corte bovino, caixa de produto) centralizado na transição entre o topo vermelho e a base creme.
- **Efeitos de Fogo:** Nas extremidades laterais do produto (esquerda e direita), adicione ilustrações ou efeitos realistas de chamas de fogo quentes (em tons de laranja e amarelo vibrante) para transmitir a ideia de "oferta quente" ou "recém-saído do fogo".
- **IMPORTANTE:** Não inclua nenhuma etiqueta, tag flutuante ou selo de porcentagem de desconto sobreposta ao produto ou às chamas.

### 4. Chamada de Ação (CTA) e Preço Gigante
- **Botão de Pedido (CTA):** Logo abaixo do produto, insira uma cápsula/card em formato de pílula preta com os cantos arredondados.
  - Lado esquerdo (fundo preto): Texto "Peça agora" em fonte sem serifa branca.
  - Lado direito (fundo vermelho): Número do telefone/WhatsApp de contato em destaque.
- **Nome do Produto:** Centralizado na área clara abaixo da pílula, exiba o NOME DO PRODUTO INFORMADO PELO USUÁRIO (ex: "Picanha selecionada") em tipografia sem serifa robusta e cor preta sólida.
- **Preço Gigante:**
  - O valor numérico principal deve ser exibido em tamanho gigante e negrito na cor vermelha viva.
  - A unidade de medida (ex: "kg", "un") alinhada à esquerda em cor preta.
  - Os centavos (ex: ",99") posicionados na parte superior direita do preço principal em cor preta.

### 5. Rodapé Institucional
- Na base da imagem, inclua as informações de localização e marca do cliente dispostas horizontalmente:
  - Canto esquerdo: Ícone de pino de mapa (vermelho) + Endereço completo em texto escuro.
  - Centro: Cápsula preta arredondada com o site da empresa em texto branco.
  - Canto direito: Logotipo da empresa (ex: ícone de carne/marca) + Nome da loja.

### Regras de Estilo e Consistência
- Manter o equilíbrio entre a energia comercial do topo 3D e a clareza limpa da base de preços.
- Tipografia do preço e dados institucionais estritamente geométrica e sem serifa (como Montserrat, Inter ou SF Pro Display).
- Evite ruídos visuais excessivos fora dos efeitos de fogo e do título metálico.
`,
  },
  {
    id: "retail-cosmetics-delicate-promo",
    title: "Oferta Delicada de Cosméticos / Varejo Skincare",
    description: "Layout comercial suave e elegante para produtos de beleza, skincare e autocuidado, combinando tons pastel com destaque promocional refinado.",
    category: "Cosmético/Beleza",
    subcategory: "Produto/ Promoção",
    previewColor: "bg-purple-100 text-purple-900",
    basePrompt: `
Crie uma peça publicitária de varejo focada em Cosméticos, Skincare e Autocuidado (ex: cremes hidratantes, séruns, perfumes, loções de corpo ou produtos de spa), com uma estética leve, limpa e acolhedora.

A composição deve equilibrar o visual de oferta comercial com a sofisticação e delicadeza do universo da beleza.

### 1. Fundo e Atmosfera Visual
- **Fundo:** Gradiente suave e luminoso em tons pastel (ex: transição entre pêssego claro, lilás/lavanda, rosa aveludado e creme).
- **Grafismos de Fundo:** Formas geométricas orgânicas com cantos amplamente arredondados (estilo cápsula ou arcos) em tons ligeiramente mais claros, criando camadas sutis de profundidade atrás do produto.
- **Iluminação:** Luz difusa e suave de estúdio, projetando sombras macias abaixo da embalagem.

### 2. Elemento Central (Produto Hero)
- Imagem do cosmético em alta resolução (ex: tubo de creme, frasco de sérum com conta-gotas, ou pote de hidratante) posicionado no centro do layout com uma leve inclinação dinâmica.
- A embalagem deve ter iluminação realista, destacando o acabamento do frasco (mormaço, fosco ou brilhante) com recorte perfeito de fundo transparente.
- **Selo de Apoio:** Próximo ao topo da embalagem, inclua um selo circular discreto em linha fina com um ícone minimalista (ex: "TRANSFORME EM PRESENTE", "LIVRE DE PARABENOS" ou "CRUELTY FREE").

### 3. Hierarquia de Texto e Oferta (Esquerda e Topo)
- **Topo (Nome da Linha e Produto):**
  - Nome principal da linha/coleção em destaque com fonte arredondada moderna (ex: "Ternura", "Glow", "Essência").
  - Nome técnico do produto logo abaixo em tipografia limpa, sem serifa e em tamanho médio (ex: "Creme Hidratante Para Mãos e Pés 100g").
- **Bloco de Preço (Meio/Esquerda):**
  - Apresente o preço de forma integrada e não agressiva: Moeda e valor em tamanho grande, na cor lilás ou tom pastel escuro contrastante.
  - Inclua pequenos balões/tags de apoio com cantos arredondados (ex: ícone de coração com a frase "Aproveite nossa PROMO").

### 4. Rodapé e Chamada Emocional
- **Canto Inferior Esquerdo (Benefício/Conceito):**
  - Frase conceitual curta em destaque (ex: "Amor & Cuidado sempre!").
  - Texto complementar ressaltando os benefícios práticos do cosmético em tipografia fina com algumas palavras em itálico/negrito (ex: "Pele *bem cuidada*, renovada e *profundamente nutrida*.").
- **Canto Inferior Direito (Contato/Assinatura):**
  - Espaço limpo e minimalista reservado para a marca da loja, site ou canal de atendimento (ex: "@sualoja • www.sualoja.com.br").

### Estilo Visual e Proibições
- Estética: Feminina, suave, clean, refinada e focada em bem-estar.
- PROIBIDO: Evite QR Codes, cores neon, faixas vermelhas agressivas de supermercado, botões 3D pesados, sombras pretas marcadas ou poluição visual que afaste a sensação de delicadeza.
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

Logotipo da Marca (URL de referência):
{{logo_url}}

WhatsApp / Telefone de Contato:
{{contact_number}}

Perfil do Instagram:
{{instagram_profile}}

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

• O logotipo da marca será inserido programaticamente mais tarde via sistema. NUNCA desenhe, invente, simule ou escreva textos como "sua marca aqui", "sua logo aqui", "logo da empresa", "logo" ou qualquer texto substituto de logotipo na imagem ou dentro de abas e badges. Deixe os espaços, abas e o topo do post totalmente limpos, lisos e 100% vazios para que o logotipo da marca ({{logo_url}}) seja sobreposto posteriormente sem nenhuma obstrução visual.

• Insira o contato do Instagram ({{instagram_profile}}) e o WhatsApp/Telefone de contato ({{contact_number}}) de forma elegante, discreta e minimalista nas margens ou rodapé da arte, preferencialmente acompanhados de ícones muito simples correspondentes.

• REGRAS DE PRODUTO E MANEQUIM DE LOJA:
  - O produto (a peça de roupa) deve ter seu corte, cores, estampas e tecido preservados com fidelidade.
  - MANEQUINS DE PLÁSTICO, DE GESSO OU CABIDES NÃO SÃO O PRODUTO E NÃO SÃO PESSOAS REAIS.
  - Quando a opção de modelo humano estiver ativa, VOCÊ DEVE OBRIGATORIAMENTE REMOVER E DELETAR O MANEQUIM DE PLÁSTICO E VESTIR A PEÇA DE ROUPA EM UMA MODELO HUMANA REAL (mulher adulta de verdade com rosto, pele e cabelos reais).

• Quando a roupa estiver em um manequim ou sem modelo humano, siga obrigatoriamente as instruções abaixo:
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
CORES E IDENTIDADE VISUAL DA MARCA
--------------------------------------------------

- Se o cliente possuir cores oficiais definidas (Cor Primária: {{primary_color}} | Cor Secundária: {{secondary_color}}), utilize-as OBRIGATORIAMENTE como a base estética e a identidade visual do post.
- Se as cores NÃO estiverem definidas pelo usuário ({{primary_color}}), VOCÊ DEVE ATUAR COMO UM DESIGNER GRÁFICO / DIRETOR DE ARTE EXPERIENTE: selecione e componha autonomamente uma paleta de cores harmoniosa, sofisticada e de alto padrão sob medida para o produto, seu segmento comercial e a emoção desejada (ex: tons de madeira, terra e creme para padaria/gastronomia artesanal, tons de grafite, preto e dourado para moda premium/luxo, tons vibrantes de alto contraste para ofertas de varejo).
- Cor Primária ({{primary_color}}): Aplique como a cor base principal para fundos de destaque, cartões, estruturas geométricas, molduras ou para a cor dos títulos principais.
- Cor Secundária ({{secondary_color}}): Aplique em detalhes de acento, botões de ação (CTA), badges de preço, sublinhados, ícones de contato e destaques tipográficos.
- As cores dos textos e fontes DEVEM utilizar cores de alto contraste em relação ao fundo (como branco puro, creme ou preto sobre as cores da marca) para garantir leitura imediata e uma identidade visual limpa e profissional.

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
- Descrição

Apenas o CTA que caso não seja informado ou estiver presente no prompt com o formato {{cta}} deve ser substituído por uma chamada de ação que serve para o contextos gerais.
DE FORMA ALGUMA DEVE SER GERADA A ARTE LITERALMENTE COM O TEXTO {{cta}}!!!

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

export function isMultiImageTemplate(template?: Template | null): boolean {
  if (!template) return false;
  const subcategory = template.subcategory || "";
  const category = template.category || "";
  return (
    subcategory === "Promoção" ||
    subcategory === "Datas Comemorativas" ||
    subcategory === "Destaque" ||
    category === "Promoção" ||
    category === "Datas"
  );
}

export function isPromoTemplate(template?: Template | null): boolean {
  if (!template) return false;
  const subcategory = (template.subcategory || "").toLowerCase();
  const category = (template.category || "").toLowerCase();
  const title = (template.title || "").toLowerCase();
  const id = (template.id || "").toLowerCase();

  return (
    subcategory.includes("promo") ||
    category.includes("promo") ||
    title.includes("promo") ||
    title.includes("oferta") ||
    title.includes("liquida") ||
    id.includes("promo") ||
    id.includes("oferta")
  );
}

export function getMaxImagesForTemplate(template?: Template | null): number {
  return isMultiImageTemplate(template) ? 4 : 1;
}

export function isStoryTextOnlyTemplate(template?: Template | null): boolean {
  if (!template) return false;
  return template.category === "Stories";
}
