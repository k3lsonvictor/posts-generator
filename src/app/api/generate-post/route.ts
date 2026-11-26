import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { generatePost, imageFingerprint } from "@/services/openai";
import { TEMPLATES } from "@/lib/templates";
import { readBoundedBody } from "@/lib/read-bounded-body";
import { createAdminClient } from "@/lib/supabase/admin";
import type { CampaignBrief } from "@/types";

const MAX_REQUEST_BYTES = 12 * 1024 * 1024;
const MAX_CONCURRENT_GENERATIONS = 3;
let activeGenerations = 0;

function hash(value: string) {
  return createHash("sha256").update(value).digest();
}

function readCampaignBrief(value: unknown): CampaignBrief | undefined {
  if (typeof value !== "object" || !value) return undefined;
  const { type, objective, tone, headline, secondary, cta, pricePriority } = value as Record<string, unknown>;
  if (typeof type !== "string" || typeof objective !== "string" || typeof tone !== "string"
    || typeof headline !== "string" || typeof secondary !== "string" || typeof cta !== "string"
    || (pricePriority !== "primary" && pricePriority !== "support" && pricePriority !== "omit")) return undefined;
  const limit = (entry: string) => entry.trim().slice(0, 240);
  return { type: limit(type), objective: limit(objective), tone: limit(tone), headline: limit(headline),
    secondary: limit(secondary), cta: limit(cta), pricePriority };
}

export async function POST(request: Request) {
  const secret = process.env.PROMTO_STUDIO_API_KEY;
  if (!secret) {
    return NextResponse.json({ error: "Serviço indisponível." }, { status: 503 });
  }
  const authorization = request.headers.get("authorization");
  if (!authorization || !timingSafeEqual(hash(authorization), hash(`Bearer ${secret}`))) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  if (activeGenerations >= MAX_CONCURRENT_GENERATIONS) {
    return NextResponse.json({ error: "Gerador ocupado. Tente novamente." }, { status: 429 });
  }
  activeGenerations += 1;
  try {
    const bytes = await readBoundedBody(request, MAX_REQUEST_BYTES);
    if (!bytes) {
      return NextResponse.json({ error: "Requisição excede o limite de 12 MiB." }, { status: 413 });
    }
    let body;
    try {
      body = JSON.parse(bytes.toString("utf8"));
    } catch {
      return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
    }

    const {
      templateId,
      requestId,
      productName,
      price,
      description,
      campaignIdea,
      campaignBrief,
      primaryColor,
      secondaryColor,
      cta,
      dimension = "3:4",
      hasHumanModel = false,
      humanModelGender,
      modelStyle,
      postType = "produto",
      productImages = "[]",
      contactNumber,
      instagramProfile,
      logoUrl,
    } = body;

    if (![templateId, productName, price].every((value) => typeof value === "string" && value.trim())) {
      return NextResponse.json(
        { error: "templateId, productName e price são campos obrigatórios." },
        { status: 400 }
      );
    }

    let parsedImages: unknown;
    try {
      parsedImages = typeof productImages === "string" ? JSON.parse(productImages) : productImages;
    } catch {
      return NextResponse.json({ error: "Formato de imagens inválido." }, { status: 400 });
    }
    if (!Array.isArray(parsedImages) || !parsedImages.every(
      (image) => typeof image === "string" && /^data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/]+={0,2}$/i.test(image),
    )) {
      return NextResponse.json({ error: "Envie as imagens como PNG, JPEG ou WebP em base64." }, { status: 400 });
    }

    if (dimension !== "1:1" && dimension !== "3:4" && dimension !== "9:16") {
      return NextResponse.json({ error: "Dimensão inválida." }, { status: 400 });
    }

    const acceptedIdea = typeof campaignIdea === "string" ? campaignIdea.trim().slice(0, 240) : undefined;
    const adaptiveCampaign = acceptedIdea && process.env.STUDIO_ADAPTIVE_CAMPAIGN_LAYOUT !== "false";
    if (!adaptiveCampaign && !TEMPLATES.some((template) => template.id === templateId)) {
      return NextResponse.json(
        { error: `Template com ID '${templateId}' não encontrado.` },
        { status: 404 }
      );
    }

    const userProfile = (contactNumber || instagramProfile || logoUrl)
      ? { contactNumber, instagramProfile, logoUrl }
      : undefined;

    const result = await generatePost(
      {
        productImages: JSON.stringify(parsedImages),
        productName,
        price,
        description: typeof description === "string"
          ? description.replace(/(?:^|\. )Estilo: (?:UGC \(Foto caseira realista de cliente\)|Estúdio \(Foto profissional de catálogo em estúdio\))\s*$/, "").trim()
          : undefined,
        campaignIdea: acceptedIdea,
        campaignBrief: readCampaignBrief(campaignBrief),
        primaryColor,
        secondaryColor,
        cta,
        templateId,
        hasHumanModel,
        humanModelGender,
        modelStyle: modelStyle === "ugc" || modelStyle === "studio" ? modelStyle : undefined,
        postType,
        dimension,
      },
      userProfile
    );

    if (typeof requestId === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(requestId)) {
      try {
        const { error } = await createAdminClient().from("whatsapp_generation_events")
          .insert({ request_id: requestId, event_type: "image_generated" })
          .abortSignal(AbortSignal.timeout(2000));
        if (error && error.code !== "23505") {
          console.warn("[generate-post] Falha ao registrar imagem do WhatsApp.", error.code);
        }
      } catch {
        console.warn("[generate-post] Falha ao registrar imagem do WhatsApp.");
      }
    }

    const inputImageFingerprints = parsedImages.map(imageFingerprint);

    return NextResponse.json({ success: true, ...result, inputImageFingerprints });
  } catch {
    console.error("[generate-post] Falha na geração.");
    return NextResponse.json(
      { error: "Erro ao gerar post." },
      { status: 500 }
    );
  } finally {
    activeGenerations -= 1;
  }
}
