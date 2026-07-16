import { Template } from "@/types";

export const TEMPLATES: Template[] = [
  {
    id: "minimalist",
    title: "Minimalista",
    description: "Fundo clean, foco total no produto e tipografia moderna e espaçada.",
    previewColor: "bg-stone-50 border border-stone-200 text-stone-800",
    basePrompt: `Fundo em tom branco puro ou cinza claro limpo e plano. O produto é o elemento central absoluto, posicionado com sombras suaves e realistas no chão. Tipografia moderna, fina, limpa e minimalista com bastante espaço em branco ao redor. Sem decorações excessivas, mantendo o visual purista e clean.`,
  },
  {
    id: "elegant",
    title: "Elegante",
    description: "Fundo sofisticado, tipografia refinada e visual luxuoso e premium.",
    previewColor: "bg-slate-950 text-slate-100 border border-slate-800",
    basePrompt: `Fundo sofisticado de estúdio premium, utilizando texturas sutis e elegantes (como mármore escuro, seda escovada ou gradiente suave e profundo). Tipografia clássica, refinada e luxuosa com excelente contraste. Elementos gráficos finos e elegantes, como detalhes dourados ou prateados sutis para valorizar a exclusividade do produto.`,
  },
  {
    id: "promo",
    title: "Promoção",
    description: "Foco no preço destacado, cores vibrantes e botão visual de oferta.",
    previewColor: "bg-rose-500 text-white border-transparent",
    basePrompt: `Visual promocional impactante e dinâmico. Fundo com cores vibrantes, contrastes acentuados e formas geométricas modernas. O preço deve estar destacado com tipografia negrito e tamanho grande em um selo ou círculo de oferta. Um botão de CTA visualmente chamativo com relevo 3D ou gradiente brilhante.`,
  },
];

export const SYSTEM_PROMPT_TEMPLATE = `Você é um designer gráfico especializado em redes sociais e criador de anúncios profissionais para o Instagram.

Crie um post comercial para o Instagram utilizando exatamente o estilo e informações abaixo:

Estilo Visual:
{{template_prompt}}

Dados do Produto:
- Nome do Produto: {{product_name}}
- Descrição: {{description}}
- Preço: {{price}}
- CTA (Chamada para Ação): "{{cta}}"

Paleta de Cores da Marca:
- Cor Principal: {{primary_color}}
- Cor Secundária: {{secondary_color}}

Aparência Física do Produto:
{{product_description}}

Diretrizes Críticas de Composição:
1. O post deve ser gerado no formato quadrado exato de 1080x1080 pixels.
2. A imagem deve ser um layout pronto para publicação, parecendo um anúncio profissional.
3. Posicione o produto como o elemento de destaque principal, mantendo a fidelidade à sua descrição física (não altere o produto nem invente elementos que ele não possui).
4. Aplique a paleta de cores fornecida (Cor Principal: {{primary_color}}, Cor Secundária: {{secondary_color}}) harmoniosamente no fundo, textos ou elementos de design.
5. Insira os textos exatos fornecidos: o Nome do Produto, a Descrição do anúncio, o Preço e o CTA (como um botão ou frase de destaque).
6. Não altere o preço e não invente novos textos que não foram informados.
7. Garanta uma hierarquia visual perfeita, alta legibilidade dos textos e acabamento profissional de estúdio.`;
