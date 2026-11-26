## Integração com o Promto WhatsApp

Configure o mesmo segredo `PROMTO_STUDIO_API_KEY` neste serviço e no Promto
WhatsApp. O bot envia o segredo no cabeçalho `Authorization`. Configure os
dois serviços antes de publicar as versões em conjunto. Em produção, use uma
URL HTTPS para o gerador.

O download aceita as logos públicas do bucket `logos` do Supabase configurado.
Se o serviço entregar imagens por URL externa, adicione as respectivas origens
HTTPS exatas em `PROMTO_IMAGE_DOWNLOAD_ORIGINS`.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Layout das campanhas sugeridas

Quando o bot envia `campaignIdea`, o Studio cria a composição com base no nome
do produto, na foto, na identidade da marca e na campanha aceita. O campo
`templateId` continua aceito no contrato com o bot. Nesse modo, ele não define
o estilo visual. A escolha manual de template no Studio segue pela biblioteca.

Para rever o piloto, compare uma arte de alimento e outra de moda, conferindo
o produto, a chamada da campanha, o preço e as dimensões. Para reverter, defina
`STUDIO_ADAPTIVE_CAMPAIGN_LAYOUT=false` no Studio e redeploye. Não há migração de
banco ou alteração de créditos para esse ajuste.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# posts-generator
