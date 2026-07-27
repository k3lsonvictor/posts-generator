import { NextResponse } from "next/server";
import { generatePost, imageFingerprint } from "@/services/openai";
import { TEMPLATES } from "@/lib/templates";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      templateId,
      productName,
      price,
      description,
      primaryColor,
      secondaryColor,
      cta,
      dimension = "3:4",
      hasHumanModel = false,
      humanModelGender,
      postType = "produto",
      productImages = "[]",
      contactNumber,
      instagramProfile,
      logoUrl,
    } = body;

    if (!templateId || !productName || !price) {
      return NextResponse.json(
        { error: "templateId, productName e price são campos obrigatórios." },
        { status: 400 }
      );
    }

    const template = TEMPLATES.find((t) => t.id === templateId);
    if (!template) {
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
        productImages: typeof productImages === "string" ? productImages : JSON.stringify(productImages),
        productName,
        price,
        description,
        primaryColor,
        secondaryColor,
        cta,
        templateId,
        hasHumanModel,
        humanModelGender,
        postType,
        dimension,
      },
      userProfile
    );

    const parsedImages = typeof productImages === "string" ? JSON.parse(productImages) : productImages;
    const inputImageFingerprints = Array.isArray(parsedImages)
      ? parsedImages.filter((image): image is string => typeof image === "string").map(imageFingerprint)
      : [];

    return NextResponse.json({ success: true, ...result, inputImageFingerprints });
  } catch (error: any) {
    console.error("Erro na rota /api/generate-post do gerador-posts-ia:", error);
    return NextResponse.json(
      { error: error.message || "Erro ao gerar post no gerador-posts-ia." },
      { status: 500 }
    );
  }
}
