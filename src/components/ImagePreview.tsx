"use client";

import React from "react";
import { Download, RotateCcw, Edit } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";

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
  dimension = "3:4",
  productName,
}: ImagePreviewProps) {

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
    
    if (imageUrl.startsWith("http")) {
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

  if (!imageUrl && !isGenerating) {
    return (
      <div className="h-full min-h-[350px] flex flex-col items-center justify-center border-2 border-dashed border-muted rounded-2xl bg-card p-6 text-center space-y-3">
        <div className="size-12 rounded-xl bg-muted flex items-center justify-center text-muted-foreground">
          <img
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
      <div className={`relative ${aspectClass} w-full overflow-hidden rounded-2xl border bg-[conic-gradient(#e2e8f0_90deg,#f8fafc_90deg_180deg,#e2e8f0_180deg_270deg,#f8fafc_270deg)] [background-size:20px_20px] dark:bg-[conic-gradient(#1e293b_90deg,#0f172a_90deg_180deg,#1e293b_180deg_270deg,#0f172a_270deg)] shadow-md transition-all duration-300 max-h-[500px] mx-auto flex items-center justify-center`}>
        {imageUrl && (
          <img
            src={imageUrl}
            alt="Post Gerado por IA"
            className="w-full h-full object-contain"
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
    </div>
  );
}
