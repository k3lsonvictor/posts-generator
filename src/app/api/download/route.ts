import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const imageUrl = searchParams.get("url");
  const filename = searchParams.get("filename");

  if (!imageUrl) {
    return NextResponse.json({ error: "Parâmetro 'url' é obrigatório." }, { status: 400 });
  }

  try {
    if (imageUrl.startsWith("data:image/")) {
      const matches = imageUrl.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.*)$/);
      if (!matches) {
        return NextResponse.json({ error: "Formato de data URL inválido." }, { status: 400 });
      }
      const contentType = matches[1];
      const base64Data = matches[2];
      const buffer = Buffer.from(base64Data, "base64");
      
      const headers = new Headers();
      headers.set("Content-Type", contentType);
      headers.set("Cache-Control", "no-store, max-age=0, must-revalidate");
      if (filename) {
        headers.set("Content-Disposition", `attachment; filename="${filename}"`);
      } else {
        headers.set("Content-Disposition", "inline");
      }
      
      return new NextResponse(buffer, {
        status: 200,
        headers,
      });
    }

    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Falha ao buscar imagem da origem: ${response.statusText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const headers = new Headers();
    
    // Copy content-type from the origin response or default to image/png
    const contentType = response.headers.get("content-type") || "image/png";
    headers.set("Content-Type", contentType);
    headers.set("Cache-Control", "no-store, max-age=0, must-revalidate");
    if (filename) {
      headers.set("Content-Disposition", `attachment; filename="${filename}"`);
    } else {
      headers.set("Content-Disposition", "inline");
    }

    return new NextResponse(Buffer.from(arrayBuffer), {
      status: 200,
      headers,
    });
  } catch (error: any) {
    console.error("Erro na API de download de imagem:", error);
    return NextResponse.json(
      { error: "Falha ao processar o download da imagem." },
      { status: 500 }
    );
  }
}
