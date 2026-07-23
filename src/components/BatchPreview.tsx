"use client";

import React, { useState } from "react";
import { Download, Check, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { BatchPostResult } from "@/types";

interface BatchPreviewProps {
  results: BatchPostResult[];
  dimension?: "1:1" | "3:4" | "9:16";
  onSelectResult?: (result: BatchPostResult) => void;
  activeResultId?: string;
}

export function BatchPreview({
  results,
  dimension = "3:4",
  onSelectResult,
  activeResultId,
}: BatchPreviewProps) {
  const [selectedId, setSelectedId] = useState<string>(
    activeResultId || (results[0]?.id ?? "")
  );

  if (!results || results.length === 0) return null;

  const currentActiveId = activeResultId || selectedId;

  const handleDownloadSingle = (result: BatchPostResult) => {
    let sanitizedName = result.productName || "post-lote";
    sanitizedName = sanitizedName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");

    const filename = `${sanitizedName || "post-lote"}.png`;
    let downloadUrl = result.imageUrl;

    if (result.imageUrl.startsWith("http")) {
      downloadUrl = `/api/download?url=${encodeURIComponent(result.imageUrl)}&filename=${encodeURIComponent(filename)}`;
    }

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`Download de "${result.productName}" iniciado!`);
  };

  const handleDownloadAll = async () => {
    toast.info(`Iniciando download de ${results.length} posts do lote...`);
    for (let i = 0; i < results.length; i++) {
      setTimeout(() => {
        handleDownloadSingle(results[i]);
      }, i * 400);
    }
  };

  const handleSelect = (item: BatchPostResult) => {
    setSelectedId(item.id);
    if (onSelectResult) {
      onSelectResult(item);
    }
  };

  const aspectClass =
    dimension === "3:4"
      ? "aspect-[3/4]"
      : dimension === "9:16"
      ? "aspect-[9/16]"
      : "aspect-square";

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-md">
        <div className="flex items-center gap-2">
          <Layers className="size-5" />
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wide">
              Lote Gerado ({results.length} Posts)
            </h3>
            <p className="text-[10px] text-white/80">
              Clique em qualquer post para visualizar ou baixar.
            </p>
          </div>
        </div>

        <Button
          onClick={handleDownloadAll}
          size="sm"
          className="bg-white text-indigo-900 hover:bg-slate-100 font-bold text-xs shadow-sm cursor-pointer"
        >
          <Download className="size-3.5 mr-1.5" />
          Baixar Todos ({results.length})
        </Button>
      </div>

      {/* Grid of Results */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {results.map((item, idx) => {
          const isSelected = item.id === currentActiveId;
          return (
            <Card
              key={item.id}
              onClick={() => handleSelect(item)}
              className={`group relative overflow-hidden border transition-all cursor-pointer shadow-sm ${
                isSelected
                  ? "border-indigo-600 ring-2 ring-indigo-600/40 bg-indigo-50/20 dark:bg-indigo-950/20 shadow-md"
                  : "border-muted hover:border-indigo-400 hover:shadow"
              }`}
            >
              <div className={`relative ${aspectClass} w-full overflow-hidden bg-muted/20`}>
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  className="w-full h-full object-contain"
                />

                {/* Badge Number */}
                <div className="absolute top-1.5 left-1.5 bg-black/70 text-white text-[10px] font-mono font-bold px-1.5 py-0.5 rounded backdrop-blur-sm">
                  #{idx + 1}
                </div>

                {/* Selection indicator */}
                {isSelected && (
                  <div className="absolute top-1.5 right-1.5 size-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow">
                    <Check className="size-3 stroke-[3]" />
                  </div>
                )}
              </div>

              <CardContent className="p-2 space-y-1.5 bg-background">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-bold truncate text-foreground flex-1">
                    {item.productName}
                  </p>
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                    {item.price}
                  </span>
                </div>

                <Button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownloadSingle(item);
                  }}
                  variant="outline"
                  size="sm"
                  className="w-full h-7 text-[11px] font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-950/30 hover:text-emerald-600 hover:border-emerald-500 transition-colors cursor-pointer"
                >
                  <Download className="size-3 mr-1" />
                  Baixar Post
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
