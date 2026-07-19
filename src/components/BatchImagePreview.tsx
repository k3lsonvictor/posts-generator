"use client";

import React, { useState } from "react";
import { Download, Sparkles, AlertCircle, CheckCircle2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BatchGenerationResultItem } from "@/types";
import { toast } from "sonner";

interface BatchImagePreviewProps {
  results?: BatchGenerationResultItem[];
  isGenerating: boolean;
  dimension?: "1:1" | "3:4" | "9:16";
  onReset: () => void;
}

export function BatchImagePreview({
  results,
  isGenerating,
  dimension = "1:1",
  onReset,
}: BatchImagePreviewProps) {
  const [selectedImageModal, setSelectedImageModal] = useState<BatchGenerationResultItem | null>(null);

  const downloadImage = (imageUrl: string, productName: string) => {
    let sanitizedName = productName || "post-gerado";
    sanitizedName = sanitizedName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");

    const filename = `${sanitizedName || "post-lote"}.png`;
    let downloadUrl = imageUrl;

    if (imageUrl.startsWith("http")) {
      downloadUrl = `/api/download?url=${encodeURIComponent(imageUrl)}&filename=${encodeURIComponent(filename)}`;
    }

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadAll = () => {
    if (!results || results.length === 0) return;
    const successfulItems = results.filter((r) => r.success && r.imageUrl);

    if (successfulItems.length === 0) {
      toast.error("Nenhum post disponível para download.");
      return;
    }

    successfulItems.forEach((item, index) => {
      setTimeout(() => {
        if (item.imageUrl) {
          downloadImage(item.imageUrl, item.productName);
        }
      }, index * 400); // Stagger downloads slightly to prevent browser blocking
    });

    toast.success(`Iniciando download de ${successfulItems.length} post(s)!`);
  };

  const aspectClass =
    dimension === "3:4"
      ? "aspect-[3/4]"
      : dimension === "9:16"
      ? "aspect-[9/16]"
      : "aspect-square";

  if (isGenerating) {
    return (
      <Card className="border shadow-sm p-8 text-center min-h-[350px] flex flex-col items-center justify-center space-y-4">
        <div className="size-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center animate-bounce">
          <Sparkles className="size-8 animate-spin" />
        </div>
        <div className="space-y-2 max-w-md">
          <h3 className="text-lg font-bold">Gerando Posts em Lote...</h3>
          <p className="text-sm text-muted-foreground">
            A Inteligência Artificial está processando cada produto do seu lote e criando os designs exclusivos. Isso pode levar alguns instantes.
          </p>
        </div>
      </Card>
    );
  }

  if (!results || results.length === 0) {
    return (
      <div className="h-full min-h-[350px] flex flex-col items-center justify-center border-2 border-dashed border-muted rounded-2xl bg-card p-6 text-center space-y-3">
        <div className="size-12 rounded-xl bg-muted flex items-center justify-center text-muted-foreground">
          <Sparkles className="size-6 opacity-40" />
        </div>
        <div className="space-y-1 max-w-sm">
          <h4 className="text-sm font-semibold">Aguardando geração do lote</h4>
          <p className="text-xs text-muted-foreground">
            Preencha as configurações e adicione os produtos no formulário ao lado para ver a galeria de posts gerados aqui.
          </p>
        </div>
      </div>
    );
  }

  const successCount = results.filter((r) => r.success).length;

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-muted/30 p-4 rounded-xl border">
        <div>
          <h3 className="font-bold text-base flex items-center gap-2">
            <CheckCircle2 className="size-5 text-emerald-500" />
            Galeria do Lote ({successCount}/{results.length} Sucessos)
          </h3>
          <p className="text-xs text-muted-foreground">
            Seus posts foram gerados e estão prontos para download.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            className="text-xs"
          >
            Gerar Novo Lote
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleDownloadAll}
            className="text-xs font-semibold flex items-center gap-1.5 shadow-xs"
          >
            <Download className="size-4" />
            Baixar Todos ({successCount})
          </Button>
        </div>
      </div>

      {/* Grid of Generated Posts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {results.map((item, idx) => (
          <Card key={item.id || idx} className="overflow-hidden border shadow-xs flex flex-col">
            <div
              className={`relative ${aspectClass} w-full overflow-hidden bg-slate-900 group flex items-center justify-center`}
            >
              {item.success && item.imageUrl ? (
                <>
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedImageModal(item)}
                      className="text-xs flex items-center gap-1"
                    >
                      <ExternalLink className="size-3.5" />
                      Ampliar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => downloadImage(item.imageUrl!, item.productName)}
                      className="text-xs flex items-center gap-1"
                    >
                      <Download className="size-3.5" />
                      Baixar
                    </Button>
                  </div>
                </>
              ) : (
                <div className="p-4 text-center space-y-2 text-destructive">
                  <AlertCircle className="size-8 mx-auto opacity-80" />
                  <p className="text-xs font-medium">{item.error || "Erro ao gerar post"}</p>
                </div>
              )}
            </div>

            <CardContent className="p-3 border-t flex items-center justify-between gap-2 bg-card">
              <div className="truncate">
                <span className="text-xs font-bold block truncate">{item.productName}</span>
                <span className="text-[10px] text-muted-foreground">Post #{idx + 1}</span>
              </div>

              {item.success && item.imageUrl && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-7 shrink-0"
                  onClick={() => downloadImage(item.imageUrl!, item.productName)}
                  title="Baixar post"
                >
                  <Download className="size-3.5" />
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Modal for viewing full image */}
      {selectedImageModal && selectedImageModal.imageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedImageModal(null)}
        >
          <div
            className="relative max-w-2xl w-full max-h-[90vh] bg-card rounded-2xl p-4 overflow-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">{selectedImageModal.productName}</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedImageModal(null)}
              >
                ✕
              </Button>
            </div>

            <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-black flex items-center justify-center">
              <img
                src={selectedImageModal.imageUrl}
                alt={selectedImageModal.productName}
                className="max-h-[70vh] object-contain"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                size="sm"
                onClick={() => {
                  downloadImage(selectedImageModal.imageUrl!, selectedImageModal.productName);
                  setSelectedImageModal(null);
                }}
              >
                <Download className="size-4 mr-2" />
                Baixar Post
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
