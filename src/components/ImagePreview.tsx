"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Download, RotateCcw, Edit, Eye, EyeOff, Clipboard, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

async function cropImageToDimension(src: string, dimension: "3:4" | "9:16"): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    if (src.startsWith("http")) {
      img.crossOrigin = "anonymous";
    }
    
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let targetWidth = 1024;
      let targetHeight = 1024;
      let sourceX = 0;

      if (dimension === "3:4") {
        targetWidth = 768;
        sourceX = 128;
      } else if (dimension === "9:16") {
        targetWidth = 576;
        sourceX = 224;
      }

      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(src);
        return;
      }

      ctx.drawImage(img, sourceX, 0, targetWidth, 1024, 0, 0, targetWidth, 1024);
      resolve(canvas.toDataURL("image/png"));
    };

    img.onerror = (e) => {
      reject(e);
    };

    if (src.startsWith("http")) {
      img.src = `/api/download?url=${encodeURIComponent(src)}`;
    } else {
      img.src = src;
    }
  });
}

interface ImagePreviewProps {
  imageUrl?: string;
  revisedPrompt?: string;
  onGenerateAgain: () => void;
  onModifyPrompt: () => void;
  isGenerating: boolean;
  dimension?: "1:1" | "3:4" | "9:16";
  productName?: string;
}

export function ImagePreview({
  imageUrl,
  revisedPrompt,
  onGenerateAgain,
  onModifyPrompt,
  isGenerating,
  dimension = "1:1",
  productName,
}: ImagePreviewProps) {
  const [showPrompt, setShowPrompt] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleDownload = async () => {
    if (!imageUrl) return;

    // Sanitize filename based on product name
    let sanitizedName = productName || "post-gerado";
    sanitizedName = sanitizedName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remove accents
      .replace(/[^a-z0-9]/g, "-") // Replace non-alphanumeric with hyphen
      .replace(/-+/g, "-") // Collapse consecutive hyphens
      .replace(/^-+|-+$/g, ""); // Trim hyphens
    
    const filename = `${sanitizedName || "post-gerado"}.png`;

    let downloadUrl = imageUrl;
    
    // If it is a vertical aspect ratio, crop the square image dynamically in the browser
    if (dimension !== "1:1") {
      try {
        downloadUrl = await cropImageToDimension(imageUrl, dimension);
      } catch (e) {
        console.error("Erro ao cortar imagem para o download:", e);
      }
    } else if (imageUrl.startsWith("http")) {
      // Use the download API only for external web URLs to bypass CORS.
      // Base64 data URLs are downloaded directly by the browser to avoid URL size limit errors.
      downloadUrl = `/api/download?url=${encodeURIComponent(imageUrl)}&filename=${encodeURIComponent(filename)}`;
    }

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success("Download iniciado com sucesso!");
  };

  const copyToClipboard = () => {
    if (!revisedPrompt) return;
    navigator.clipboard.writeText(revisedPrompt);
    setCopied(true);
    toast.success("Prompt copiado para a área de transferência!");
    setTimeout(() => setCopied(false), 2000);
  };

  if (!imageUrl && !isGenerating) {
    return (
      <div className="h-full min-h-[350px] flex flex-col items-center justify-center border-2 border-dashed border-muted rounded-2xl bg-card p-6 text-center space-y-3">
        <div className="size-12 rounded-xl bg-muted flex items-center justify-center text-muted-foreground">
          <Image
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'/%3E%3C/svg%3E"
            alt="Image placeholder"
            width={24}
            height={24}
            className="opacity-40"
          />
        </div>
        <div className="space-y-1 max-w-sm">
          <h4 className="text-sm font-semibold">Aguardando geração do post</h4>
          <p className="text-xs text-muted-foreground">
            Preencha os dados do produto no formulário e clique em "Gerar Post" para ver o resultado aqui.
          </p>
        </div>
      </div>
    );
  }

  const aspectClass = dimension === "3:4"
    ? "aspect-[3/4]"
    : dimension === "9:16"
    ? "aspect-[9/16]"
    : "aspect-square";

  return (
    <div className="space-y-4">
      <div className={`relative ${aspectClass} w-full overflow-hidden rounded-2xl border bg-stone-100 shadow-md transition-all duration-300 max-h-[500px] mx-auto`}>
        {imageUrl && (
          <Image
            src={imageUrl}
            alt="Post Gerado por IA"
            fill
            className="object-cover"
            priority
            unoptimized
          />
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <Button
          onClick={handleDownload}
          disabled={!imageUrl || isGenerating}
          className="bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer font-medium"
        >
          <Download className="size-4 mr-2" />
          Download
        </Button>

        <Button
          onClick={onGenerateAgain}
          disabled={isGenerating}
          variant="outline"
          className="cursor-pointer font-medium"
        >
          <RotateCcw className="size-4 mr-2" />
          Gerar Novamente
        </Button>

        <Button
          onClick={onModifyPrompt}
          disabled={isGenerating}
          variant="outline"
          className="cursor-pointer font-medium"
        >
          <Edit className="size-4 mr-2" />
          Alterar Dados
        </Button>
      </div>

      {revisedPrompt && (
        <div className="border rounded-xl p-3 bg-muted/40 space-y-2">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowPrompt(!showPrompt)}
              className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              {showPrompt ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              {showPrompt ? "Ocultar Prompt da Imagem" : "Visualizar Prompt da Imagem"}
            </button>
            
            {showPrompt && (
              <button
                onClick={copyToClipboard}
                className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-muted cursor-pointer"
                title="Copiar prompt"
              >
                {copied ? <Check className="size-3.5 text-emerald-600" /> : <Clipboard className="size-3.5" />}
              </button>
            )}
          </div>

          {showPrompt && (
            <p className="text-xs text-muted-foreground font-mono leading-relaxed bg-background p-2.5 rounded border max-h-40 overflow-y-auto whitespace-pre-wrap">
              {revisedPrompt}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
