import type { NextRequest } from "next/server";
import { readBoundedBody } from "@/lib/read-bounded-body";
import { createClient } from "@/lib/supabase/server";

const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);

function canDownload(url: URL) {
  if (url.username || url.password) return false;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (
    supabaseUrl &&
    url.origin === new URL(supabaseUrl).origin &&
    url.pathname.startsWith("/storage/v1/object/public/logos/")
  ) {
    return true;
  }

  return url.protocol === "https:" &&
    (process.env.PROMTO_IMAGE_DOWNLOAD_ORIGINS ?? "")
      .split(",")
      .some((origin) => origin.trim() === url.origin);
}

export async function GET(request: NextRequest) {
  const imageUrl = request.nextUrl.searchParams.get("url");
  const filename = request.nextUrl.searchParams.get("filename");
  let url: URL;
  try {
    url = new URL(imageUrl ?? "");
    if (!canDownload(url)) throw new Error("Origem não autorizada.");
  } catch {
    return Response.json({ error: "Origem da imagem inválida." }, { status: 400 });
  }

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: "Não autorizado." }, { status: 401 });

    const response = await fetch(url, {
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const contentType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
    if (!response.ok || !contentType || !IMAGE_TYPES.has(contentType)) {
      await response.body?.cancel();
      return Response.json({ error: "Imagem indisponível." }, { status: 502 });
    }

    const body = await readBoundedBody(response, MAX_IMAGE_BYTES);
    if (!body) return Response.json({ error: "Imagem excede o limite de 12 MiB." }, { status: 413 });

    return new Response(new Uint8Array(body), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": filename
          ? `attachment; filename="${filename.slice(0, 128).replace(/[^a-zA-Z0-9._-]/g, "_")}"`
          : "inline",
      },
    });
  } catch {
    return Response.json({ error: "Falha ao processar o download da imagem." }, { status: 502 });
  }
}
