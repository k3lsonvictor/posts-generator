"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { UploadCloud, Trash2 } from "lucide-react";

interface ImageUploaderProps {
  value?: string[]; // Array of base64 strings
  onChange: (base64List: string[]) => void;
  maxImages: number;
}

export function ImageUploader({ value, onChange, maxImages }: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  // Normalize value to always be a string array
  const normalizedValue = Array.isArray(value)
    ? value
    : typeof value === "string" && value
    ? [value]
    : [];

  const processFiles = (files: FileList | File[]) => {
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    const currentImages = normalizedValue;
    const remainingSlots = maxImages - currentImages.length;

    if (remainingSlots <= 0) {
      alert(`Você já atingiu o limite de ${maxImages} imagens.`);
      return;
    }

    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    if (files.length > remainingSlots) {
      alert(`Apenas as primeiras ${remainingSlots} imagens serão adicionadas devido ao limite.`);
    }

    const newImages = [...currentImages];
    let loadedCount = 0;
    const targetsToLoad = filesToProcess.filter(file => {
      if (!validTypes.includes(file.type)) {
        alert(`O arquivo "${file.name}" não é uma imagem suportada. Envie apenas JPG, PNG ou WEBP.`);
        return false;
      }
      if (file.size > 4 * 1024 * 1024) {
        alert(`A imagem "${file.name}" deve ter no máximo 4MB para processamento rápido.`);
        return false;
      }
      return true;
    });

    if (targetsToLoad.length === 0) return;

    targetsToLoad.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result && typeof e.target.result === "string") {
          newImages.push(e.target.result);
          loadedCount++;
          if (loadedCount === targetsToLoad.length) {
            onChange(newImages);
          }
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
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

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleRemove = (index: number) => {
    const newList = normalizedValue.filter((_, i) => i !== index);
    onChange(newList);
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
        multiple={maxImages > 1}
        className="hidden"
      />

      {normalizedValue.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 border border-muted/60 bg-muted/5 rounded-xl">
          {normalizedValue.map((imgBase64, index) => (
            <div
              key={index}
              className="relative aspect-square rounded-lg overflow-hidden border bg-stone-100 dark:bg-stone-900 group shadow-sm"
            >
              <Image
                src={imgBase64}
                alt={`Produto ${index + 1}`}
                fill
                className="object-contain p-1.5"
                unoptimized
              />
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="absolute top-1.5 right-1.5 p-1.5 bg-destructive/90 hover:bg-destructive text-destructive-foreground rounded-md shadow-sm transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                title="Remover imagem"
              >
                <Trash2 className="size-3.5" />
              </button>
              <div className="absolute bottom-1 left-1 bg-black/60 text-[10px] text-white px-1.5 py-0.5 rounded font-mono">
                #{index + 1}
              </div>
            </div>
          ))}

          {normalizedValue.length < maxImages && (
            <label
              htmlFor="product-image-upload"
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`relative aspect-square flex flex-col items-center justify-center border-2 border-dashed rounded-lg transition-all cursor-pointer ${
                isDragActive
                  ? "border-primary bg-primary/10"
                  : "border-muted-foreground/20 hover:border-primary/50 hover:bg-muted/50"
              }`}
            >
              <UploadCloud className="size-5 text-primary mb-1" />
              <span className="text-[10px] font-medium text-center px-1">
                Adicionar ({normalizedValue.length}/{maxImages})
              </span>
            </label>
          )}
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
                Arraste a(s) foto(s) do produto ou <span className="text-primary underline">clique para buscar</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Suporta JPG, PNG e WEBP (Máx. 4MB por imagem)
              </p>
              <p className="text-[11px] font-semibold text-primary/80">
                Limite para este template: {maxImages} {maxImages > 1 ? "fotos" : "foto"}
              </p>
            </div>
          </div>
        </label>
      )}
    </div>
  );
}
