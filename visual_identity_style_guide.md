# 🎨 Guia de Identidade Visual e Estilo - Gerador de Posts com IA

Este guia estabelece os padrões visuais, decisões de design, paleta de cores, tipografia e diretrizes de interface para o projeto **/gerador-posts-ia**. Ele serve como uma referência para desenvolvedores e designers que trabalham na evolução do produto, garantindo consistência visual.

---

## 📌 1. Conceito e Proposta Visual

O **Gerador de Posts com IA** é um produto focado em agilidade, produtividade e conversão para pequenos empreendedores e criadores de conteúdo. A identidade visual foi desenhada para refletir:
- **Profissionalismo**: Geração de criativos de alta qualidade técnica e visual.
- **Tecnologia & IA**: Uso sutil de gradientes modernos e bordas limpas para passar a ideia de automação inteligente.
- **Simplicidade & Foco**: Interface minimalista (sem excessos visuais) que direciona o foco do usuário para o upload da imagem e visualização dos resultados.

---

## 🎨 2. Sistema de Cores (Paleta baseada em OKLCH)

A aplicação utiliza o espaço de cores **OKLCH** configurado nativamente no Tailwind CSS para garantir uniformidade e transições de cor mais naturais.

### Modo Claro (Light Mode)
O modo claro é focado em legibilidade e contraste limpo.
- **Background Principal**: `oklch(1 0 0)` (Branco puro)
- **Foreground (Texto)**: `oklch(0.145 0 0)` (Cinza muito escuro / Preto suave)
- **Primary (Destaques/Ações)**: `oklch(0.205 0 0)` (Preto profundo)
- **Secondary / Accent**: `oklch(0.97 0 0)` (Cinza ultra-claro para fundos secundários)
- **Muted Foreground**: `oklch(0.556 0 0)` (Cinza médio para legendas e placeholders)
- **Borda / Inputs**: `oklch(0.922 0 0)` (Linhas finas e discretas)

### Modo Escuro (Dark Mode)
O modo escuro traz um visual premium e tecnológico, confortável para longas sessões de uso.
- **Background Principal**: `oklch(0.145 0 0)` (Cinza escuro profundo)
- **Foreground (Texto)**: `oklch(0.985 0 0)` (Off-white / Branco suave)
- **Primary**: `oklch(0.922 0 0)` (Cinza claro de alto contraste)
- **Secondary / Accent**: `oklch(0.269 0 0)` (Grafite escuro para botões secundários)
- **Borda**: `oklch(1 0 0 / 10%)` (Bordas semitransparentes que evitam linhas duras no escuro)

---

## 🔤 3. Tipografia e Escrita

A tipografia do projeto utiliza fontes modernas otimizadas para leitura digital, importadas do Google Fonts na configuração da Next.js:

- **Fonte Principal (Sans-serif)**: `Geist Sans` (`--font-geist-sans`). Uma fonte geométrica, de traço elegante e excelente legibilidade em tamanhos pequenos e médios.
- **Fonte Monoespaçada**: `Geist Mono` (`--font-geist-mono`). Utilizada estritamente para dados estruturados, códigos de cores, valores de métricas e pequenos detalhes técnicos.

### Hierarquia Visual:
- **Títulos de Seção / Headers**: Bold com espaçamento levemente reduzido (`tracking-tight`) para um visual editorial moderno.
- **Textos de Apoio / Parágrafos**: Regular (Peso 400), com altura de linha espaçosa (`leading-relaxed`) para facilitar a escaneabilidade.

---

## 🧱 4. Componentes e Elementos de Interface

A biblioteca de componentes é construída no topo de **Shadcn UI** com modificações para se alinhar com a identidade de validação do produto.

### Cantos Arredondados (Borders & Radius)
A identidade utiliza cantos arredondados suavizados, mas não excessivamente circulares:
- **Raio Base (`--radius`)**: `0.625rem` (`10px`).
- **Cards e Inputs**: Aplicam o raio base para passar uma sensação amigável e moderna.
- **Botões principais**: Seguem o padrão do raio base, com pequenas variações conforme a hierarquia da tela.

### Micro-animações e Transições
A interface não deve parecer estática. Para isso, são implementados:
- **Transições suaves**: Aplicação de transição de opacidade e cores em todos os elementos interativos (`transition-all duration-200 ease-in-out`).
- **Animações de entrada**: Uso de `tw-animate-css` para transições de carregamento, esqueletos de imagem e popovers.
- **Estados de Foco (Focus States)**: Destaques de foco discretos usando um anel suavizado (`outline-ring/50`) para garantir acessibilidade sem poluir o visual.

---

## ✍️ 5. Tom de Voz da Aplicação

Como a ferramenta destina-se a pessoas gerando conteúdo de marketing para redes sociais, a linguagem da interface é:
- **Objetiva e Direta**: Sem enrolação. O usuário deve saber exatamente o que o botão faz (ex: *"Gerar Posts com IA"*, *"Visualizar em Lote"*).
- **Incentivadora**: O uso de copys de carregamento e feedback dinâmicos criam uma jornada positiva para o usuário (ex: *"Criando posts profissionais... 🚀"*).
- **Profissional**: Evita jargões técnicos excessivos e foca nos benefícios de marketing (ex: *"Criativo profissional para o Instagram"* em vez de *"DALL-E Output"*).
