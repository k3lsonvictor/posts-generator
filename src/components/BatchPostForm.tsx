"use client";

import React, { useState } from "react";
import { Plus, Trash2, Upload, Sparkles, SlidersHorizontal, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { TemplateSelector } from "./TemplateSelector";
import { ColorPicker } from "./ColorPicker";
import { BatchProductItem, BatchGenerationData } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface BatchPostFormProps {
  onSubmit: (data: BatchGenerationData) => void;
  isLoading: boolean;
  initialValues?: {
    primaryColor?: string;
    secondaryColor?: string;
  };
}

export function BatchPostForm({ onSubmit, isLoading, initialValues }: BatchPostFormProps) {
  const [templateId, setTemplateId] = useState<string>("dark-fashion");
  const [primaryColor, setPrimaryColor] = useState<string>(initialValues?.primaryColor || "#4f46e5");
  const [secondaryColor, setSecondaryColor] = useState<string>(initialValues?.secondaryColor || "#f59e0b");
  const [cta, setCta] = useState<string>("Garanta o Seu!");
  const [dimension, setDimension] = useState<"1:1" | "3:4" | "9:16">("1:1");
  const [hasHumanModel, setHasHumanModel] = useState<boolean>(false);
  const [humanModelGender, setHumanModelGender] = useState<"man" | "woman">("man");

  const [products, setProducts] = useState<BatchProductItem[]>([
    {
      id: "prod-1",
      productImage: "",
      productName: "",
      price: "",
      description: "",
    },
  ]);

  // Handle bulk file upload to generate product cards automatically
  const handleBulkImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newProducts: BatchProductItem[] = [];
    const readPromises: Promise<void>[] = [];

    Array.from(files).forEach((file, idx) => {
      readPromises.push(
        new Promise<void>((resolve) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            const base64 = event.target?.result as string;
            // Clean up filename to guess product name
            const nameFromFilename = file.name
              .replace(/\.[^/.]+$/, "")
              .replace(/[-_]/g, " ")
              .replace(/\b\w/g, (l) => l.toUpperCase());

            newProducts.push({
              id: `prod-${Date.now()}-${idx}`,
              productImage: base64,
              productName: nameFromFilename,
              price: "",
              description: "",
            });
            resolve();
          };
          reader.readAsDataURL(file);
        })
      );
    });

    Promise.all(readPromises).then(() => {
      setProducts((prev) => {
        // If the only product card is empty, replace it
        const firstIsEmpty = prev.length === 1 && !prev[0].productImage && !prev[0].productName;
        return firstIsEmpty ? newProducts : [...prev, ...newProducts];
      });
      toast.success(`${newProducts.length} produto(s) adicionado(s) a partir das imagens!`);
    });
  };

  const handleSingleImageUpload = (id: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, productImage: base64 } : p))
      );
    };
    reader.readAsDataURL(file);
  };

  const updateProductField = (id: string, field: keyof BatchProductItem, value: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const addProductCard = () => {
    setProducts((prev) => [
      ...prev,
      {
        id: `prod-${Date.now()}-${prev.length}`,
        productImage: "",
        productName: "",
        price: "",
        description: "",
      },
    ]);
  };

  const removeProductCard = (id: string) => {
    if (products.length <= 1) {
      toast.error("O lote deve conter pelo menos 1 produto.");
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!templateId) {
      toast.error("Selecione um template.");
      return;
    }
    if (!cta.trim()) {
      toast.error("Informe a Chamada para Ação (CTA).");
      return;
    }
    if (products.length === 0) {
      toast.error("Adicione pelo menos um produto.");
      return;
    }

    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      if (!p.productImage) {
        toast.error(`O produto #${i + 1} (${p.productName || "Sem nome"}) precisa de uma foto.`);
        return;
      }
      if (!p.productName.trim()) {
        toast.error(`O produto #${i + 1} precisa ter um nome.`);
        return;
      }
      if (!p.price.trim()) {
        toast.error(`O produto #${i + 1} (${p.productName}) precisa ter um preço.`);
        return;
      }
    }

    onSubmit({
      products,
      primaryColor,
      secondaryColor,
      cta,
      templateId,
      hasHumanModel,
      humanModelGender,
      dimension,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Configuration Header Card */}
      <Card className="border shadow-sm">
        <CardContent className="pt-6 space-y-5">
          <div className="flex items-center space-x-2 text-primary">
            <SlidersHorizontal className="size-5" />
            <h3 className="font-semibold text-lg">Configurações Gerais do Lote</h3>
          </div>

          {/* Template Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Estilo do Template</Label>
            <TemplateSelector value={templateId} onChange={setTemplateId} />
          </div>

          {/* Dimension & CTA */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="batch-dimension" className="text-sm font-medium">
                Formato / Dimensão do Post
              </Label>
              <Select
                value={dimension}
                onValueChange={(val) => val && setDimension(val as "1:1" | "3:4" | "9:16")}
              >
                <SelectTrigger id="batch-dimension">
                  <SelectValue placeholder="Selecione o formato" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1:1">Quadrado (1:1 - Feed Instagram)</SelectItem>
                  <SelectItem value="3:4">Retrato (3:4 - Feed Otimizado)</SelectItem>
                  <SelectItem value="9:16">Stories / Reels (9:16)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="batch-cta" className="text-sm font-medium">
                Chamada para Ação (CTA)
              </Label>
              <Input
                id="batch-cta"
                value={cta}
                onChange={(e) => setCta(e.target.value)}
                placeholder="Ex: Compre Agora, Garanta o Seu"
              />
            </div>
          </div>

          {/* Brand Colors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ColorPicker
              id="batch-primary-color"
              label="Cor Principal da Marca"
              value={primaryColor}
              onChange={setPrimaryColor}
            />
            <ColorPicker
              id="batch-secondary-color"
              label="Cor Secundária da Marca"
              value={secondaryColor}
              onChange={setSecondaryColor}
            />
          </div>

          {/* Human Model Toggle */}
          <div className="pt-2 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="batch-human-model"
                checked={hasHumanModel}
                onChange={(e) => setHasHumanModel(e.target.checked)}
                className="size-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="batch-human-model" className="text-sm font-medium cursor-pointer">
                Incluir modelo humano interagindo com os produtos
              </Label>
            </div>

            {hasHumanModel && (
              <div className="flex items-center space-x-2">
                <Label className="text-xs text-muted-foreground">Gênero:</Label>
                <Select
                  value={humanModelGender}
                  onValueChange={(val) => val && setHumanModelGender(val as "man" | "woman")}
                >
                  <SelectTrigger className="w-[120px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="man">Masculino</SelectItem>
                    <SelectItem value="woman">Feminino</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Products Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-muted/40 p-4 rounded-xl border">
          <div>
            <h3 className="font-semibold text-base flex items-center gap-2">
              <Package className="size-5 text-primary" />
              Produtos do Lote ({products.length})
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Cada produto irá gerar 1 post individual.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Bulk upload button */}
            <Label
              htmlFor="bulk-file-upload"
              className="cursor-pointer bg-primary/10 text-primary hover:bg-primary/20 text-xs font-medium px-3 py-2 rounded-lg border border-primary/20 flex items-center gap-1.5 transition-colors"
            >
              <Upload className="size-3.5" />
              Upload em Massa (Várias Fotos)
            </Label>
            <input
              id="bulk-file-upload"
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={handleBulkImageUpload}
            />

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addProductCard}
              className="text-xs flex items-center gap-1"
            >
              <Plus className="size-3.5" />
              Adicionar Produto
            </Button>
          </div>
        </div>

        {/* Product Cards List */}
        <div className="space-y-4">
          {products.map((prod, index) => (
            <Card key={prod.id} className="border shadow-xs hover:border-primary/40 transition-colors">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Produto #{index + 1}
                  </span>
                  {products.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeProductCard(prod.id)}
                      className="text-destructive hover:bg-destructive/10 h-7 px-2 text-xs"
                    >
                      <Trash2 className="size-3.5 mr-1" />
                      Remover
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                  {/* Photo Thumbnail / Uploader */}
                  <div className="md:col-span-1 space-y-1">
                    <Label className="text-xs font-medium">Foto do Produto *</Label>
                    {prod.productImage ? (
                      <div className="relative aspect-square w-full rounded-lg overflow-hidden border bg-muted flex items-center justify-center group">
                        <img
                          src={prod.productImage}
                          alt={prod.productName || `Produto #${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Label
                            htmlFor={`single-upload-${prod.id}`}
                            className="cursor-pointer text-white text-xs bg-black/50 px-2 py-1 rounded border border-white/30"
                          >
                            Trocar foto
                          </Label>
                        </div>
                      </div>
                    ) : (
                      <Label
                        htmlFor={`single-upload-${prod.id}`}
                        className="cursor-pointer flex flex-col items-center justify-center aspect-square w-full border-2 border-dashed border-muted-foreground/30 hover:border-primary/60 rounded-lg bg-muted/20 hover:bg-muted/40 transition-all text-center p-2"
                      >
                        <Upload className="size-5 text-muted-foreground mb-1" />
                        <span className="text-xs text-muted-foreground font-medium">
                          Carregar Foto
                        </span>
                      </Label>
                    )}
                    <input
                      id={`single-upload-${prod.id}`}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleSingleImageUpload(prod.id, file);
                      }}
                    />
                  </div>

                  {/* Form fields */}
                  <div className="md:col-span-3 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label htmlFor={`name-${prod.id}`} className="text-xs font-medium">
                          Nome do Produto *
                        </Label>
                        <Input
                          id={`name-${prod.id}`}
                          value={prod.productName}
                          onChange={(e) => updateProductField(prod.id, "productName", e.target.value)}
                          placeholder="Ex: Tênis Air Max Zero"
                          className="h-9 text-sm"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor={`price-${prod.id}`} className="text-xs font-medium">
                          Preço *
                        </Label>
                        <Input
                          id={`price-${prod.id}`}
                          value={prod.price}
                          onChange={(e) => updateProductField(prod.id, "price", e.target.value)}
                          placeholder="Ex: R$ 299,90"
                          className="h-9 text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`desc-${prod.id}`} className="text-xs font-medium">
                        Descrição / Detalhes (Opcional)
                      </Label>
                      <Textarea
                        id={`desc-${prod.id}`}
                        value={prod.description || ""}
                        onChange={(e) => updateProductField(prod.id, "description", e.target.value)}
                        placeholder="Ex: Confortável, 100% couro legítimo"
                        rows={2}
                        className="text-sm resize-none"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Summary and Submit Button */}
      <Card className="border bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5">
        <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <span className="text-sm font-semibold block">
              Resumo do Lote: {products.length} post(s) a ser(em) gerado(s)
            </span>
            <span className="text-xs text-muted-foreground">
              Consumo estimado: <strong className="text-primary">{products.length} crédito(s)</strong>
            </span>
          </div>

          <Button
            type="submit"
            disabled={isLoading || products.length === 0}
            size="lg"
            className="w-full sm:w-auto font-semibold px-6 shadow-md"
          >
            {isLoading ? (
              <>
                <Sparkles className="size-4 mr-2 animate-spin" />
                Gerando Lote...
              </>
            ) : (
              <>
                <Sparkles className="size-4 mr-2" />
                Gerar {products.length} Post(s) em Lote
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </form>
  );
}
