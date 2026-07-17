"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { UploadCloud, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ImageUploaderProps {
  value?: string; // Base64 string
  onChange: (base64: string) => void;
}

export function ImageUploader({ value, onChange }: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [fileName, setFileName] = useState<string>("");

  const processFile = (file: File) => {
    // Validate file type
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      alert("Por favor, envie apenas imagens JPG, PNG ou WEBP.");
      return;
    }

    // Limit size to 4MB for faster base64 transmission
    if (file.size > 4 * 1024 * 1024) {
      alert("A imagem deve ter no máximo 4MB para processamento rápido.");
      return;
    }

    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === "string") {
        onChange(e.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <input
        type="file"
        id="product-image-upload"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".jpg,.jpeg,.png,.webp"
        className="hidden"
      />

      {value ? (
        <div
          className="relative flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-6 transition-all min-h-[180px] border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/2"
        >
          <div className="relative w-full flex flex-col items-center gap-3">
            <div className="relative w-32 h-32 rounded-lg overflow-hidden border bg-stone-100 shadow-sm">
              <Image
                src={value}
                alt="Preview do Produto"
                fill
                className="object-contain p-1"
                unoptimized // Since it's a base64 image data url
              />
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground truncate max-w-[200px] font-medium">
                {fileName || "imagem-do-produto.png"}
              </p>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="mt-2"
                onClick={handleRemove}
              >
                <Trash2 className="size-3.5 mr-1" />
                Remover foto
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <label
          htmlFor="product-image-upload"
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-6 transition-all min-h-[180px] ${
            isDragActive
              ? "border-primary bg-primary/10 scale-[0.99]"
              : "border-muted-foreground/20 hover:border-primary/50 hover:bg-muted/50 cursor-pointer"
          }`}
        >
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="p-3 bg-muted rounded-full text-muted-foreground">
              <UploadCloud className="size-6 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">
                Arraste a foto do produto ou <span className="text-primary underline">clique para buscar</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Suporta JPG, PNG e WEBP (Máx. 4MB)
              </p>
            </div>
          </div>
        </label>
      )}
    </div>
  );
}
