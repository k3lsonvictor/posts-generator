"use client";

import React from "react";
import Image from "next/image";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Sparkles, SlidersHorizontal, ChevronDown, Scissors, Layers, Package, User, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ImageUploader } from "./ImageUploader";
import { TemplateSelector } from "./TemplateSelector";
import { ColorPicker } from "./ColorPicker";
import { GenerateButton } from "./GenerateButton";
import { TEMPLATES, isMultiImageTemplate, getMaxImagesForTemplate, isPromoTemplate, isStoryTextOnlyTemplate } from "@/lib/templates";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const postFormSchema = z.object({
  generationMode: z.enum(["single", "batch"]).optional(),
  isWishPost: z.boolean().optional(),
  productImages: z.array(z.string()),
  productName: z.string().optional(),
  description: z.string().optional(),
  price: z.string().optional(),
  primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, "Formato de cor inválido (HEX)."),
  secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, "Formato de cor inválido (HEX)."),
  cta: z.string().optional(),
  templateId: z.string().min(1, "Selecione um template."),
  campaignTitle: z.string().optional(),
  hasHumanModel: z.boolean(),
  humanModelGender: z.enum(["man", "woman"]).optional(),
  products: z.array(
    z.object({
      name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres."),
      price: z.string().optional(),
      description: z.string().optional(),
    })
  ).optional(),
  dimension: z.enum(["1:1", "3:4", "9:16"]),
}).superRefine((data, ctx) => {
  const isBatchMode = data.generationMode === "batch";

  if (isBatchMode) {
    if (!data.productImages || data.productImages.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Envie pelo menos uma foto de produto para o lote.",
        path: ["productImages"],
      });
      return;
    }

    if (!data.products || data.products.length !== data.productImages.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Por favor, preencha as informações de todos os produtos enviados.",
        path: ["products"],
      });
      return;
    }

    data.products.forEach((prod, index) => {
      if (!prod.name || prod.name.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "O nome do produto deve ter pelo menos 2 caracteres.",
          path: ["products", index, "name"],
        });
      }
      if (!data.isWishPost && (!prod.price || !prod.price.trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "O preço é obrigatório.",
          path: ["products", index, "price"],
        });
      }
    });
  } else {
    const template = TEMPLATES.find((t) => t.id === data.templateId);
    const isMultiImageStyle = isMultiImageTemplate(template);
    const max = getMaxImagesForTemplate(template);
    const categoryLabel = template?.subcategory || template?.category || "";
    const isStoryTextOnly = isStoryTextOnlyTemplate(template);

    if (isStoryTextOnly) return;

    if (!data.productImages || data.productImages.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "A foto do produto é obrigatória.",
        path: ["productImages"],
      });
    } else if (data.productImages.length > max) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Para o estilo de template selecionado (${categoryLabel}), o máximo de fotos permitido é ${max}.`,
        path: ["productImages"],
      });
    }

    const showMultipleProducts = isMultiImageStyle && data.productImages.length > 1;

    if (showMultipleProducts) {
      if (!data.products || data.products.length !== data.productImages.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Informações de todos os produtos são obrigatórias.",
          path: ["products"],
        });
        return;
      }

      data.products.forEach((prod, index) => {
        if (!prod.name || prod.name.trim().length < 2) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "O nome do produto deve ter pelo menos 2 caracteres.",
            path: ["products", index, "name"],
          });
        }
        if (!data.isWishPost && (!prod.price || !prod.price.trim())) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "O preço é obrigatório.",
            path: ["products", index, "price"],
          });
        }
      });
    } else {
      if (!data.productName || data.productName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "O nome do produto deve ter pelo menos 2 caracteres.",
          path: ["productName"],
        });
      }
      if (!data.isWishPost && (!data.price || !data.price.trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "O preço é obrigatório.",
          path: ["price"],
        });
      }
    }
  }
});

export type PostFormValues = z.infer<typeof postFormSchema>;

interface PostFormProps {
  onSubmit: (data: PostFormValues) => void;
  isLoading: boolean;
  initialValues?: Partial<PostFormValues>;
}

const DEFAULT_VALUES: PostFormValues = {
  generationMode: "single",
  productImages: [],
  productName: "",
  description: "",
  price: "",
  primaryColor: "#4f46e5", // Indigo 600
  secondaryColor: "#f59e0b", // Amber 500
  cta: "",
  templateId: "minimalist",
  hasHumanModel: false,
  humanModelGender: "woman",
  products: [],
  dimension: "3:4",
};

export function PostForm({ onSubmit, isLoading, initialValues }: PostFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    watch,
    setValue,
    getValues,
  } = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: { ...DEFAULT_VALUES, ...initialValues },
    mode: "onChange",
  });

  const generationMode = watch("generationMode") || "single";
  const isBatchMode = generationMode === "batch";
  const hasHumanModel = watch("hasHumanModel");
  const templateId = watch("templateId");
  const rawProductImages = watch("productImages");

  const [showAdvanced, setShowAdvanced] = React.useState(false);
  const [openProductAdvanced, setOpenProductAdvanced] = React.useState<Record<number, boolean>>({});

  // Normalize productImages to always be an array of strings
  const productImages = Array.isArray(rawProductImages)
    ? rawProductImages
    : typeof rawProductImages === "string" && rawProductImages
      ? [rawProductImages]
      : [];

  React.useEffect(() => {
    if (initialValues?.primaryColor) {
      setValue("primaryColor", initialValues.primaryColor);
    }
    if (initialValues?.secondaryColor) {
      setValue("secondaryColor", initialValues.secondaryColor);
    }
  }, [initialValues?.primaryColor, initialValues?.secondaryColor, setValue]);

  React.useEffect(() => {
    if (!templateId) return;
    const selectedTemplate = TEMPLATES.find((t) => t.id === templateId);
    const max = isBatchMode ? 20 : getMaxImagesForTemplate(selectedTemplate);

    if (typeof rawProductImages === "string" && rawProductImages) {
      setValue("productImages", [rawProductImages]);
    } else if (Array.isArray(rawProductImages) && rawProductImages.length > max) {
      setValue("productImages", rawProductImages.slice(0, max));
    }
  }, [templateId, rawProductImages, isBatchMode, setValue]);

  React.useEffect(() => {
    if (isBatchMode) {
      const currentProducts = getValues("products") || [];
      const targetLen = productImages.length;
      if (currentProducts.length !== targetLen) {
        const newProducts = Array.from({ length: targetLen }, (_, i) => {
          return currentProducts[i] || { name: "", price: "", description: "" };
        });
        setValue("products", newProducts, { shouldValidate: true });
      }
      return;
    }

    if (!templateId) return;
    const selectedTemplate = TEMPLATES.find((t) => t.id === templateId);
    const isMultiImageStyle = isMultiImageTemplate(selectedTemplate);

    const showMultipleProducts = isMultiImageStyle && productImages.length > 1;

    if (showMultipleProducts) {
      const currentProducts = getValues("products") || [];
      const currentLen = currentProducts.length;
      const targetLen = productImages.length;
      if (currentLen !== targetLen) {
        const newProducts = Array.from({ length: targetLen }, (_, i) => {
          return currentProducts[i] || { name: "", price: "", description: "" };
        });
        setValue("products", newProducts, { shouldValidate: true });
      }
    } else {
      const currentProducts = getValues("products") || [];
      if (currentProducts.length > 0) {
        setValue("products", [], { shouldValidate: true });
      }
    }
  }, [templateId, productImages, isBatchMode, setValue, getValues]);

  const selectedTemplate = TEMPLATES.find((t) => t.id === templateId);
  const isMultiImageStyle = isMultiImageTemplate(selectedTemplate);
  const isStoryTextOnly = isStoryTextOnlyTemplate(selectedTemplate);

  const maxImages = isBatchMode ? 20 : getMaxImagesForTemplate(selectedTemplate);
  const showMultipleProducts = isBatchMode || (isMultiImageStyle && productImages.length > 1);

  // Auto-switch to single mode if story text only
  React.useEffect(() => {
    if (isStoryTextOnly && isBatchMode) {
      setValue("generationMode", "single");
    }
  }, [isStoryTextOnly, isBatchMode, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-20 md:pb-0">
      {/* Modo de Geração: Post Único ou Gerar em Lote */}
      {!isStoryTextOnly && (
      <div className="space-y-2 p-3.5 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-indigo-500/20 shadow-sm">
        <Label className="text-xs font-bold text-indigo-950 dark:text-indigo-200 uppercase tracking-wider flex items-center gap-1.5">
          <Layers className="size-4 text-indigo-600 dark:text-indigo-400" />
          Modo de Geração de Posts
        </Label>
        <Controller
          name="generationMode"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  field.onChange("single");
                  setValue("productImages", []);
                  setValue("products", []);
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  field.value === "single" || !field.value
                    ? "bg-white dark:bg-stone-900 border-indigo-600 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "border-transparent bg-transparent text-muted-foreground hover:bg-white/50 dark:hover:bg-stone-900/50"
                }`}
              >
                <Sparkles className="size-4" />
                <span>Post Único</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  field.onChange("batch");
                  setValue("productImages", []);
                  setValue("products", []);
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  field.value === "batch"
                    ? "bg-white dark:bg-stone-900 border-indigo-600 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "border-transparent bg-transparent text-muted-foreground hover:bg-white/50 dark:hover:bg-stone-900/50"
                }`}
              >
                <Layers className="size-4" />
                <span>Gerar em Lote</span>
              </button>
            </div>
          )}
        />
        <p className="text-[11px] text-muted-foreground px-1">
          {isBatchMode
            ? "Gere múltiplos posts individuais de uma só vez. Envie os produtos e informe os nomes e preços de cada um."
            : "Crie um anúncio de alta conversão para um produto específico ou combo."}
        </p>
      </div>
      )}

      {/* Step 1: Escolha o Template */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">1</span>
          Escolha o Template
        </Label>
        <Controller
          name="templateId"
          control={control}
          render={({ field }) => (
            <TemplateSelector
              value={field.value}
              onChange={(id) => {
                field.onChange(id);
                if (typeof window !== "undefined") {
                  const step2Element = document.getElementById("step-2-dimensions");
                  if (step2Element) {
                    step2Element.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                }
              }}
            />
          )}
        />
        {errors.templateId && (
          <p className="text-xs font-semibold text-destructive">{errors.templateId.message}</p>
        )}
      </div>

      {/* Step 2: Choose Dimension */}
      <div id="step-2-dimensions" className="space-y-2 scroll-mt-24">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">2</span>
          Dimensões do Post
        </Label>
        <Controller
          name="dimension"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => field.onChange("1:1")}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${field.value === "1:1"
                  ? "border-primary bg-primary/5 text-primary shadow-sm font-semibold"
                  : "border-muted hover:border-muted-foreground/30 hover:bg-muted/30"
                  }`}
              >
                <div className="size-10 border-2 border-current rounded-md mb-1.5 flex items-center justify-center font-bold text-xs shrink-0 aspect-square">
                  1:1
                </div>
                <span className="text-xs font-semibold">Quadrado</span>
                <span className="text-[10px] text-muted-foreground">Feed (1:1)</span>
              </button>

              <button
                type="button"
                onClick={() => field.onChange("3:4")}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${field.value === "3:4"
                  ? "border-primary bg-primary/5 text-primary shadow-sm font-semibold"
                  : "border-muted hover:border-muted-foreground/30 hover:bg-muted/30"
                  }`}
              >
                <div className="w-9 h-10 border-2 border-current rounded-md mb-1.5 flex items-center justify-center font-bold text-xs shrink-0">
                  3:4
                </div>
                <span className="text-xs font-semibold">Retrato</span>
                <span className="text-[10px] text-muted-foreground">1080 x 1440 (3:4)</span>
              </button>

              <button
                type="button"
                onClick={() => field.onChange("9:16")}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${field.value === "9:16"
                  ? "border-primary bg-primary/5 text-primary shadow-sm font-semibold"
                  : "border-muted hover:border-muted-foreground/30 hover:bg-muted/30"
                  }`}
              >
                <div className="w-6.5 h-10 border-2 border-current rounded-md mb-1.5 flex items-center justify-center font-bold text-xs shrink-0">
                  9:16
                </div>
                <span className="text-xs font-semibold">Stories</span>
                <span className="text-[10px] text-muted-foreground">Stories (9:16)</span>
              </button>
            </div>
          )}
        />
        {errors.dimension && (
          <p className="text-xs font-semibold text-destructive">{errors.dimension.message}</p>
        )}
      </div>

      {/* Step 3: Upload Image */}
      {!isStoryTextOnly && (
      <div className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">3</span>
          {isBatchMode ? "Fotos dos Produtos do Lote" : "Fotos do Produto"}
        </Label>
        {isBatchMode && (
          <p className="text-xs text-muted-foreground">
            Envie as fotos de todos os produtos que deseja gerar neste lote (até 20 produtos).
          </p>
        )}
        <Controller
          name="productImages"
          control={control}
          render={({ field }) => (
            <ImageUploader
              value={field.value}
              onChange={field.onChange}
              maxImages={maxImages}
            />
          )}
        />
        {errors.productImages && (
          <p className="text-xs font-semibold text-destructive">{errors.productImages.message}</p>
        )}
      </div>
      )}

      {/* Step 4: Product Info */}
      <div className="space-y-4">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">{isStoryTextOnly ? "3" : "4"}</span>
          {isStoryTextOnly ? "Detalhes do Story" : (isBatchMode ? "Nome e Preço de Cada Produto" : "Informações do Post")}
        </Label>

        <Card className="border border-muted/60 bg-muted/10 shadow-none">
          <CardContent className="p-4 space-y-4">
            {/* Título da Campanha para Templates Promocionais */}
            {isPromoTemplate(selectedTemplate) && (
              <div className="space-y-1.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200">
                <div className="flex items-center justify-between">
                  <Label htmlFor="campaignTitle" className="text-xs font-semibold flex items-center gap-1.5">
                    <Sparkles className="size-3.5 text-amber-500" />
                    Título da Campanha Promocional
                  </Label>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 italic">(Opcional)</span>
                </div>
                <Input
                  id="campaignTitle"
                  placeholder="Ex: Oferta da Semana, Liquidação de Verão, Queima de Estoque, Black Friday"
                  className="h-9 text-sm bg-background border-amber-500/30"
                  disabled={isLoading}
                  {...register("campaignTitle")}
                />
                <p className="text-[11px] text-muted-foreground">
                  Título de destaque para aparecer no topo das artes.
                </p>
              </div>
            )}

            <div className="flex items-center space-x-2 bg-background/50 border rounded-lg p-3">
              <input 
                type="checkbox" 
                id="isWishPost" 
                className="size-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600 cursor-pointer"
                {...register("isWishPost")}
              />
              <Label htmlFor="isWishPost" className="text-sm font-medium cursor-pointer">
                Post apenas de desejo (Ocultar preço)
              </Label>
            </div>

            {isBatchMode && productImages.length === 0 ? (
              <div className="p-4 text-center rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 space-y-1">
                <p className="text-xs font-semibold">📸 Nenhuma foto enviada ainda</p>
                <p className="text-[11px] text-muted-foreground">
                  Envie as fotos dos produtos no <strong>Passo 3</strong> acima para informar o nome e o preço de cada um.
                </p>
              </div>
            ) : showMultipleProducts ? (
              <div className="space-y-4">
                {isBatchMode && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-foreground uppercase">
                      Produtos no Lote ({productImages.length})
                    </span>
                    <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">
                      Preencha os dados abaixo
                    </span>
                  </div>
                )}
                {productImages.map((imgBase64, index) => {
                  const prodError = errors.products?.[index] as any;
                  return (
                    <Card key={index} className="border border-muted bg-muted/5 shadow-none overflow-hidden">
                      <CardContent className="p-4 flex gap-4 flex-col sm:flex-row items-start">
                        {/* Thumbnail */}
                        <div className="relative size-16 rounded-lg overflow-hidden border bg-stone-100 dark:bg-stone-900 shrink-0 self-center sm:self-start">
                          <Image
                            src={imgBase64}
                            alt={`Produto ${index + 1}`}
                            fill
                            className="object-contain p-1"
                            unoptimized
                          />
                          <div className="absolute bottom-0 right-0 bg-indigo-600 text-[9px] text-white px-1.5 py-0.5 rounded font-mono font-bold">
                            #{index + 1}
                          </div>
                        </div>

                        {/* Inputs */}
                        <div className="flex-1 w-full space-y-3">
                          <div className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1">
                            <span>Produto #{index + 1}</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <Label htmlFor={`products.${index}.name`} className="text-[11px] font-medium text-muted-foreground">
                                Nome do Produto <span className="text-destructive">*</span>
                              </Label>
                              <Input
                                id={`products.${index}.name`}
                                placeholder="Ex: Tênis Runner Air"
                                className="h-8 text-xs"
                                disabled={isLoading}
                                {...register(`products.${index}.name` as const)}
                              />
                              {prodError?.name && (
                                <p className="text-[10px] font-semibold text-destructive">{prodError.name.message}</p>
                              )}
                            </div>

                            <div className="space-y-1">
                              <Label htmlFor={`products.${index}.price`} className="text-[11px] font-medium text-muted-foreground">
                                Preço do Produto <span className="text-destructive">*</span>
                              </Label>
                              <Input
                                id={`products.${index}.price`}
                                placeholder="Ex: R$ 299,90"
                                className="h-8 text-xs"
                                disabled={isLoading}
                                {...register(`products.${index}.price` as const)}
                              />
                              {prodError?.price && (
                                <p className="text-[10px] font-semibold text-destructive">{prodError.price.message}</p>
                              )}
                            </div>
                          </div>

                          {/* Opções Avançadas do Produto */}
                          <div className="border rounded-lg p-2.5 bg-background/50 space-y-2">
                            <button
                              type="button"
                              onClick={() => setOpenProductAdvanced(prev => ({ ...prev, [index]: !prev[index] }))}
                              className="flex items-center justify-between w-full text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-1.5">
                                <SlidersHorizontal className="size-3 text-indigo-500" />
                                <span>Opções Avançadas (Descrição)</span>
                              </div>
                              <ChevronDown className={`size-3.5 transition-transform duration-200 ${openProductAdvanced[index] ? "rotate-180" : ""}`} />
                            </button>

                            {openProductAdvanced[index] && (
                              <div className="pt-2 border-t space-y-1 animate-in fade-in slide-in-from-top-1 duration-200">
                                <div className="flex items-center justify-between">
                                  <Label htmlFor={`products.${index}.description`} className="text-[11px] font-medium text-muted-foreground">
                                    Descrição do Produto
                                  </Label>
                                  <span className="text-[9px] text-muted-foreground italic">(Opcional)</span>
                                </div>
                                <Textarea
                                  id={`products.${index}.description`}
                                  placeholder="Ex: Conforto extremo e design anatômico."
                                  className="min-h-[50px] text-xs resize-none py-1.5"
                                  disabled={isLoading}
                                  {...register(`products.${index}.description` as const)}
                                />
                                {prodError?.description && (
                                  <p className="text-[10px] font-semibold text-destructive">{prodError.description.message}</p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
                {errors.products && typeof errors.products.message === "string" && (
                  <p className="text-xs font-semibold text-destructive">{errors.products.message}</p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {!isStoryTextOnly ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Product Name */}
                    <div className="space-y-1.5">
                      <Label htmlFor="productName" className="text-xs font-medium">Nome do Produto</Label>
                      <Input
                        id="productName"
                        placeholder="Ex: Tênis Runner Air"
                        className="h-9 text-sm"
                        disabled={isLoading}
                        {...register("productName")}
                      />
                      {errors.productName && (
                        <p className="text-xs font-semibold text-destructive">{errors.productName.message}</p>
                      )}
                    </div>

                    {/* Price */}
                    <div className="space-y-1.5">
                      <Label htmlFor="price" className="text-xs font-medium">Preço</Label>
                      <Input
                        id="price"
                        placeholder="Ex: R$ 299,90"
                        className="h-9 text-sm"
                        disabled={isLoading}
                        {...register("price")}
                      />
                      {errors.price && (
                        <p className="text-xs font-semibold text-destructive">{errors.price.message}</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="description-story" className="text-xs font-medium">Texto / Descrição do Story</Label>
                      <span className="text-[10px] text-muted-foreground italic">(Opcional)</span>
                    </div>
                    <Textarea
                      id="description-story"
                      placeholder="Ex: Bom dia! Loja aberta e cheia de novidades por aqui. ✨"
                      className="min-h-[70px] text-sm resize-none"
                      disabled={isLoading}
                      {...register("description")}
                    />
                    {errors.description && (
                      <p className="text-xs font-semibold text-destructive">{errors.description.message}</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Opções Avançadas Acordeão */}
            <div className="border rounded-xl p-3.5 bg-muted/20 space-y-3">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center justify-between w-full text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="size-3.5 text-indigo-500" />
                  <span>Opções Avançadas</span>
                </div>
                <ChevronDown className={`size-4 transition-transform duration-200 ${showAdvanced ? "rotate-180" : ""}`} />
              </button>

              {showAdvanced && (
                <div className="pt-3 border-t border-muted/40 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
                  {/* Descrição da Oferta (Modo Produto Único) */}
                  {!showMultipleProducts && !isStoryTextOnly && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="description" className="text-xs font-medium">Descrição da Oferta</Label>
                        <span className="text-[10px] text-muted-foreground italic">(Opcional - a IA gerará se vazio)</span>
                      </div>
                      <Textarea
                        id="description"
                        placeholder="Ex: Conforto extremo e design anatômico para suas corridas diárias."
                        className="min-h-[70px] text-sm resize-none"
                        disabled={isLoading}
                        {...register("description")}
                      />
                      {errors.description && (
                        <p className="text-xs font-semibold text-destructive">{errors.description.message}</p>
                      )}
                    </div>
                  )}

                  {/* Cores da Identidade Visual */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Cores da Identidade Visual</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Controller
                        name="primaryColor"
                        control={control}
                        render={({ field }) => (
                          <ColorPicker
                            id="primaryColor"
                            label="Cor Principal"
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />

                      <Controller
                        name="secondaryColor"
                        control={control}
                        render={({ field }) => (
                          <ColorPicker
                            id="secondaryColor"
                            label="Cor Secundária"
                            value={field.value}
                            onChange={field.onChange}
                          />
                        )}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Selecionar pessoa por IA */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Selecionar pessoa por IA</Label>
                <Controller
                  name="hasHumanModel"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value ? "true" : "false"}
                      onValueChange={(val) => field.onChange(val === "true")}
                      disabled={isLoading}
                    >
                      <SelectTrigger className="w-full text-sm h-9">
                        <SelectValue>{field.value ? "Sim" : "Não"}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Sim</SelectItem>
                        <SelectItem value="false">Não</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* Gênero do Modelo */}
              {hasHumanModel ? (
                <div className="space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
                  <Label className="text-xs font-medium">Gênero do Modelo</Label>
                  <Controller
                    name="humanModelGender"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={field.value || "woman"}
                        onValueChange={field.onChange}
                        disabled={isLoading}
                      >
                        <SelectTrigger className="w-full text-sm h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="woman">Feminino (Mulher)</SelectItem>
                          <SelectItem value="man">Masculino (Homem)</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              ) : (
                <div className="hidden sm:block" />
              )}
            </div>

            {/* CTA */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="cta" className="text-xs font-medium">Frase do Botão / CTA</Label>
                <span className="text-[10px] text-muted-foreground italic">(Opcional)</span>
              </div>
              <Input
                id="cta"
                placeholder="Ex: Compre agora, Peça já, Saiba mais (ou deixe em branco sem botão)"
                className="h-9 text-sm"
                disabled={isLoading}
                {...register("cta")}
              />
              {errors.cta && (
                <p className="text-xs font-semibold text-destructive">{errors.cta.message}</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Step 4: Submission */}
      <div className="fixed bottom-0 left-0 right-0 z-40 p-3 bg-background/90 backdrop-blur-md border-t border-border/40 shadow-xl md:relative md:bottom-auto md:left-auto md:right-auto md:z-auto md:p-0 md:bg-transparent md:border-none md:shadow-none">
        <GenerateButton
          isLoading={isLoading}
          text={isBatchMode ? `GERAR ${productImages.length > 0 ? productImages.length : ""} POSTS EM LOTE`.trim() : undefined}
        />
      </div>
    </form>
  );
}



export const enhanceImageSchema = z.object({
  generationMode: z.enum(["single", "batch"]).optional(),
  productImage: z.string().optional(),
  productImages: z.array(z.string()).optional(),
  instructions: z.string().max(150, "A instrução deve ter no máximo 150 caracteres.").optional(),
  dimension: z.enum(["1:1", "3:4", "9:16"]),
}).refine((data) => {
  if (data.generationMode === "batch") {
    return data.productImages && data.productImages.length > 0;
  }
  return !!data.productImage;
}, {
  message: "A foto do produto é obrigatória.",
  path: ["productImage"]
});

export type EnhanceImageFormValues = z.infer<typeof enhanceImageSchema>;

interface EnhanceImageFormProps {
  onSubmit: (data: EnhanceImageFormValues) => void;
  isLoading: boolean;
  initialValues?: Partial<EnhanceImageFormValues>;
}

export function EnhanceImageForm({ onSubmit, isLoading, initialValues }: EnhanceImageFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    watch,
    setValue,
  } = useForm<EnhanceImageFormValues>({
    resolver: zodResolver(enhanceImageSchema),
    defaultValues: {
      generationMode: "single",
      productImage: "",
      productImages: [],
      instructions: "",
      dimension: "1:1",
      ...initialValues,
    },
    mode: "onChange",
  });

  const instructions = watch("instructions") || "";
  const generationMode = watch("generationMode") || "single";
  const isBatchMode = generationMode === "batch";
  const rawProductImages = watch("productImages") || [];
  const [savedPrompts, setSavedPrompts] = React.useState<string[]>([]);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("gerador-posts:saved-enhance-prompts");
      if (saved) {
        try {
          setSavedPrompts(JSON.parse(saved));
        } catch (e) {
          console.error("Erro ao carregar prompts salvos", e);
        }
      }
    }
  }, []);

  const handleSavePrompt = () => {
    const trimmed = instructions.trim();
    if (!trimmed) return;
    if (savedPrompts.includes(trimmed)) {
      toast.error("Este prompt já está salvo!");
      return;
    }
    const updated = [trimmed, ...savedPrompts];
    setSavedPrompts(updated);
    localStorage.setItem("gerador-posts:saved-enhance-prompts", JSON.stringify(updated));
    toast.success("Prompt salvo com sucesso!");
  };

  const handleDeletePrompt = (e: React.MouseEvent, promptToDelete: string) => {
    e.stopPropagation();
    const updated = savedPrompts.filter((p) => p !== promptToDelete);
    setSavedPrompts(updated);
    localStorage.setItem("gerador-posts:saved-enhance-prompts", JSON.stringify(updated));
    toast.success("Prompt removido.");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-20 md:pb-0">
      {/* Modo de Geração: Melhorar Única ou Lote */}
      <div className="space-y-2 p-3.5 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-indigo-500/20 shadow-sm">
        <Label className="text-xs font-bold text-indigo-950 dark:text-indigo-200 uppercase tracking-wider flex items-center gap-1.5">
          <Layers className="size-4 text-indigo-600 dark:text-indigo-400" />
          Modo de Geração
        </Label>
        <Controller
          name="generationMode"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  field.onChange("single");
                  setValue("productImages", []);
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  field.value === "single" || !field.value
                    ? "bg-white dark:bg-stone-900 border-indigo-600 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "border-transparent bg-transparent text-muted-foreground hover:bg-white/50 dark:hover:bg-stone-900/50"
                }`}
              >
                <Sparkles className="size-4" />
                <span>Melhorar Única</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  field.onChange("batch");
                  setValue("productImage", "");
                }}
                className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  field.value === "batch"
                    ? "bg-white dark:bg-stone-900 border-indigo-600 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "border-transparent bg-transparent text-muted-foreground hover:bg-white/50 dark:hover:bg-stone-900/50"
                }`}
              >
                <Layers className="size-4" />
                <span>Melhorar em Lote</span>
              </button>
            </div>
          )}
        />
      </div>

      {/* Step 1: Upload Image(s) */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">1</span>
          Foto{isBatchMode ? "s" : ""} do Produto
        </Label>
        {isBatchMode ? (
          <Controller
            name="productImages"
            control={control}
            render={({ field }) => (
              <ImageUploader
                value={field.value || []}
                onChange={(urls) => field.onChange(urls)}
                maxImages={20}
              />
            )}
          />
        ) : (
          <Controller
            name="productImage"
            control={control}
            render={({ field }) => (
              <ImageUploader
                value={field.value ? [field.value] : []}
                onChange={(urls) => field.onChange(urls[0] || "")}
                maxImages={1}
              />
            )}
          />
        )}
        {errors.productImage && (
          <p className="text-xs font-semibold text-destructive">{errors.productImage.message}</p>
        )}
      </div>

      {/* Step 2: Custom Instructions */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label htmlFor="instructions" className="text-sm font-semibold flex items-center gap-1.5">
            <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">2</span>
            O que deseja melhorar? (Opcional)
          </Label>
          <span className={`text-[10px] font-semibold ${instructions.length >= 150 ? "text-destructive" : "text-muted-foreground"}`}>
            {instructions.length}/150
          </span>
        </div>
        <div className="relative">
          <Textarea
            id="instructions"
            placeholder="Ex: Fundo cinza escuro de estúdio, iluminação lateral azul, aumentar contraste..."
            maxLength={150}
            className="min-h-[85px] pr-10 resize-none text-sm"
            disabled={isLoading}
            {...register("instructions")}
          />
          {instructions.trim().length > 0 && (
            <button
              type="button"
              onClick={handleSavePrompt}
              className="absolute right-2.5 bottom-2.5 p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all cursor-pointer"
              title="Salvar este prompt"
            >
              <Save className="size-4" />
            </button>
          )}
        </div>
        {errors.instructions && (
          <p className="text-xs font-semibold text-destructive">{errors.instructions.message}</p>
        )}

        {/* Saved Prompts Section */}
        {savedPrompts.length > 0 && (
          <div className="space-y-1.5 pt-1.5">
            <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">Prompts Salvos</span>
            <div className="flex flex-wrap gap-1.5 max-h-[120px] overflow-y-auto pr-1">
              {savedPrompts.map((p, idx) => (
                <div
                  key={idx}
                  onClick={() => setValue("instructions", p, { shouldValidate: true })}
                  className="group flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-muted/30 hover:bg-muted text-xs text-foreground cursor-pointer hover:border-primary/30 transition-all font-medium max-w-[280px]"
                >
                  <span className="truncate flex-1" title={p}>{p}</span>
                  <button
                    type="button"
                    onClick={(e) => handleDeletePrompt(e, p)}
                    className="p-0.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/5 cursor-pointer opacity-70 hover:opacity-100 transition-opacity"
                    title="Excluir prompt salvo"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Step 3: Dimensões */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">3</span>
          Dimensões do Post
        </Label>
        <Controller
          name="dimension"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => field.onChange("1:1")}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${field.value === "1:1"
                  ? "border-primary bg-primary/5 text-primary shadow-sm font-semibold"
                  : "border-muted hover:border-muted-foreground/30 hover:bg-muted/30"
                  }`}
              >
                <div className="size-10 border-2 border-current rounded-md mb-1.5 flex items-center justify-center font-bold text-xs shrink-0 aspect-square">
                  1:1
                </div>
                <span className="text-xs font-semibold">Quadrado</span>
                <span className="text-[10px] text-muted-foreground">Feed (1:1)</span>
              </button>

              <button
                type="button"
                onClick={() => field.onChange("3:4")}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${field.value === "3:4"
                  ? "border-primary bg-primary/5 text-primary shadow-sm font-semibold"
                  : "border-muted hover:border-muted-foreground/30 hover:bg-muted/30"
                  }`}
              >
                <div className="w-7.5 h-10 border-2 border-current rounded-md mb-1.5 flex items-center justify-center font-bold text-xs shrink-0">
                  3:4
                </div>
                <span className="text-xs font-semibold">Retrato</span>
                <span className="text-[10px] text-muted-foreground">Feed (3:4)</span>
              </button>

              <button
                type="button"
                onClick={() => field.onChange("9:16")}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${field.value === "9:16"
                  ? "border-primary bg-primary/5 text-primary shadow-sm font-semibold"
                  : "border-muted hover:border-muted-foreground/30 hover:bg-muted/30"
                  }`}
              >
                <div className="w-5.5 h-10 border-2 border-current rounded-md mb-1.5 flex items-center justify-center font-bold text-xs shrink-0">
                  9:16
                </div>
                <span className="text-xs font-semibold">Vertical</span>
                <span className="text-[10px] text-muted-foreground">Stories (9:16)</span>
              </button>
            </div>
          )}
        />
        {errors.dimension && (
          <p className="text-xs font-semibold text-destructive">{errors.dimension.message}</p>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 p-3 bg-background/90 backdrop-blur-md border-t border-border/40 shadow-xl md:relative md:bottom-auto md:left-auto md:right-auto md:z-auto md:p-0 md:bg-transparent md:border-none md:shadow-none">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 h-11 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold shadow-md hover:shadow-lg disabled:opacity-50 transition-all cursor-pointer"
        >
          <Sparkles className="size-4" />
          {isLoading ? "Melhorando..." : isBatchMode ? `Melhorar ${rawProductImages.length > 0 ? rawProductImages.length : ""} Fotos em Lote`.trim() : "Melhorar Imagem"}
        </button>
      </div>
    </form>
  );
}

export const removeBgSchema = z.object({
  productImage: z.string().min(1, "A foto do produto é obrigatória."),
});

export type RemoveBgFormValues = z.infer<typeof removeBgSchema>;

interface RemoveBgFormProps {
  onSubmit: (data: RemoveBgFormValues) => void;
  isLoading: boolean;
  initialValues?: Partial<RemoveBgFormValues>;
}

export function RemoveBgForm({ onSubmit, isLoading, initialValues }: RemoveBgFormProps) {
  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RemoveBgFormValues>({
    resolver: zodResolver(removeBgSchema),
    defaultValues: {
      productImage: "",
      ...initialValues,
    },
    mode: "onChange",
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-20 md:pb-0">
      {/* Step 1: Upload Image */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">1</span>
          Foto do Produto para Remoção de Fundo
        </Label>
        <p className="text-xs text-muted-foreground">
          Envie a imagem do seu produto. A Inteligência Artificial irá isolar o produto mantendo 100% dos seus detalhes originais.
        </p>
        <Controller
          name="productImage"
          control={control}
          render={({ field }) => (
            <ImageUploader
              value={field.value ? [field.value] : []}
              onChange={(urls) => field.onChange(urls[0] || "")}
              maxImages={1}
            />
          )}
        />
        {errors.productImage && (
          <p className="text-xs font-semibold text-destructive">{errors.productImage.message}</p>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 p-3 bg-background/90 backdrop-blur-md border-t border-border/40 shadow-xl md:relative md:bottom-auto md:left-auto md:right-auto md:z-auto md:p-0 md:bg-transparent md:border-none md:shadow-none">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 h-11 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold shadow-md hover:shadow-lg disabled:opacity-50 transition-all cursor-pointer"
        >
          <Scissors className="size-4" />
          {isLoading ? "Removendo Fundo..." : "Remover Fundo da Imagem"}
        </button>
      </div>
    </form>
  );
}

export const virtualModelSchema = z.object({
  productImage: z.string().min(1, "A foto da roupa é obrigatória."),
  productImageBack: z.string().optional(),
  gender: z.enum(["man", "woman"]),
  styleType: z.enum(["studio", "ugc"]),
  poseScenario: z.string().optional(),
  generationView: z.enum(["single", "double"]),
}).superRefine((data, ctx) => {
  if (data.generationView === "double" && !data.productImageBack) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "A foto das costas é obrigatória para o Look Completo.",
      path: ["productImageBack"],
    });
  }
});

export type VirtualModelFormValues = z.infer<typeof virtualModelSchema>;

interface VirtualModelFormProps {
  onSubmit: (data: VirtualModelFormValues) => void;
  isLoading: boolean;
  initialValues?: Partial<VirtualModelFormValues>;
}

export function VirtualModelForm({ onSubmit, isLoading, initialValues }: VirtualModelFormProps) {
  const {
    handleSubmit,
    control,
    formState: { errors },
    watch,
  } = useForm<VirtualModelFormValues>({
    resolver: zodResolver(virtualModelSchema),
    defaultValues: {
      productImage: "",
      productImageBack: "",
      gender: "woman",
      styleType: "studio",
      poseScenario: "movimento",
      generationView: "single",
      ...initialValues,
    },
    mode: "onChange",
  });

  const styleType = watch("styleType");
  const generationView = watch("generationView");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-20 md:pb-0">
      {/* Step 1: Modo de Geração */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">1</span>
          Modo de Geração
        </Label>
        <p className="text-xs text-muted-foreground">
          Escolha se deseja gerar apenas a foto de frente ou o par consistente de frente + costas.
        </p>
        <Controller
          name="generationView"
          control={control}
          render={({ field }) => (
            <Select
              value={field.value}
              onValueChange={field.onChange}
              disabled={isLoading}
            >
              <SelectTrigger className="w-full text-sm h-9">
                <SelectValue placeholder="Selecione o modo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="single">Apenas Frente</SelectItem>
                <SelectItem value="double">Gerar Look Completo (Frente + Costas) - Consome 2 créditos</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
      </div>

      {/* Step 2: Upload Clothing Image(s) */}
      <div className="space-y-4">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">2</span>
          Fotos da Peça de Roupa
        </Label>
        {generationView === "double" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Foto da Frente */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold flex items-center gap-1">
                Foto da Frente (Obrigatório)
              </Label>
              <Controller
                name="productImage"
                control={control}
                render={({ field }) => (
                  <ImageUploader
                    value={field.value ? [field.value] : []}
                    onChange={(urls) => field.onChange(urls[0] || "")}
                    maxImages={1}
                  />
                )}
              />
              {errors.productImage && (
                <p className="text-xs font-semibold text-destructive">{errors.productImage.message}</p>
              )}
            </div>

            {/* Foto das Costas */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold flex items-center gap-1">
                Foto das Costas (Obrigatório)
              </Label>
              <Controller
                name="productImageBack"
                control={control}
                render={({ field }) => (
                  <ImageUploader
                    value={field.value ? [field.value] : []}
                    onChange={(urls) => field.onChange(urls[0] || "")}
                    maxImages={1}
                  />
                )}
              />
              {errors.productImageBack && (
                <p className="text-xs font-semibold text-destructive">{errors.productImageBack.message}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <Label className="text-xs font-semibold flex items-center gap-1">
              Foto da Frente/Peça Principal (Obrigatório)
            </Label>
            <p className="text-xs text-muted-foreground">
              Envie a foto da roupa (em manequim, cabide ou superfície plana) que o modelo virtual irá vestir.
            </p>
            <Controller
              name="productImage"
              control={control}
              render={({ field }) => (
                <ImageUploader
                  value={field.value ? [field.value] : []}
                  onChange={(urls) => field.onChange(urls[0] || "")}
                  maxImages={1}
                />
              )}
            />
            {errors.productImage && (
              <p className="text-xs font-semibold text-destructive">{errors.productImage.message}</p>
            )}
          </div>
        )}
      </div>

      {/* Step 3: Model Gender */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">3</span>
          Gênero do Modelo Virtual
        </Label>
        <Controller
          name="gender"
          control={control}
          render={({ field }) => (
            <Select
              value={field.value}
              onValueChange={field.onChange}
              disabled={isLoading}
            >
              <SelectTrigger className="w-full text-sm h-9">
                <SelectValue placeholder="Selecione o gênero" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="woman">Feminino (Mulher)</SelectItem>
                <SelectItem value="man">Masculino (Homem)</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
        {errors.gender && (
          <p className="text-xs font-semibold text-destructive">{errors.gender.message}</p>
        )}
      </div>

      {/* Step 4: Photo Style / Quality */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">4</span>
          Estilo da Foto / Qualidade
        </Label>
        <p className="text-xs text-muted-foreground">
          Escolha entre um visual profissional de estúdio ou foto realista de cotidiano (UGC).
        </p>
        <Controller
          name="styleType"
          control={control}
          render={({ field }) => (
            <Select
              value={field.value}
              onValueChange={field.onChange}
              disabled={isLoading}
            >
              <SelectTrigger className="w-full text-sm h-9">
                <SelectValue placeholder="Selecione o estilo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="studio">Estúdio (Profissional, Fundo Clean, Iluminação Controlada)</SelectItem>
                <SelectItem value="ugc">UGC (Realista, Iluminação Natural, Poses no Dia a Dia)</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
        {errors.styleType && (
          <p className="text-xs font-semibold text-destructive">{errors.styleType.message}</p>
        )}
      </div>

      {/* Step 5: Pose / Scenario (conditional on styleType === "ugc") */}
      {styleType === "ugc" && (
        <div className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
          <Label className="text-sm font-semibold flex items-center gap-1.5">
            <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">5</span>
            Ambiente e Pose do Modelo
          </Label>
          <p className="text-xs text-muted-foreground">
            Escolha uma pose e cenário específico para dar um toque mais realista à foto de estilo UGC.
          </p>
          <Controller
            name="poseScenario"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value || "movimento"}
                onValueChange={field.onChange}
                disabled={isLoading}
              >
                <SelectTrigger className="w-full text-sm h-9">
                  <SelectValue placeholder="Selecione o ambiente e a pose" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="selfie_espelho">📱 Selfie no espelho (Quarto/Provador)</SelectItem>
                  <SelectItem value="selfie_frontal">🤳 Selfie frontal casual (Rosto/Busto)</SelectItem>
                  <SelectItem value="cotidiano">☕ No cotidiano (Sentado em um café)</SelectItem>
                  <SelectItem value="movimento">🚶 Em movimento (Andando na rua)</SelectItem>
                  <SelectItem value="pose_leve">🧍 Pose estilosa e relaxada (Em pé)</SelectItem>
                  <SelectItem value="sentada">🪑 Projeção sentada (Degrau/Banco/Sofá)</SelectItem>
                  <SelectItem value="boutique_pose">🛍️ Lookbook em Boutique (Pose comercial/Cruzar pernas)</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.poseScenario && (
            <p className="text-xs font-semibold text-destructive">{errors.poseScenario.message}</p>
          )}
        </div>
      )}

      {/* CTA Button */}
      <div className="fixed bottom-0 left-0 right-0 z-40 p-3 bg-background/90 backdrop-blur-md border-t border-border/40 shadow-xl md:relative md:bottom-auto md:left-auto md:right-auto md:z-auto md:p-0 md:bg-transparent md:border-none md:shadow-none">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 h-11 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold shadow-md hover:shadow-lg disabled:opacity-50 transition-all cursor-pointer"
        >
          <User className="size-4" />
          {isLoading ? "Vestindo Modelo..." : "Vestir Modelo Virtual"}
        </button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------
// CRIAÇÃO LIVRE (FREE CREATION)
// ---------------------------------------------------------------

export const freeCreateSchema = z.object({
  prompt: z.string().min(3, "Por favor, descreva o post de forma mais detalhada (mínimo 3 caracteres)."),
  productImage: z.string().optional(),
  primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, "Formato de cor inválido (HEX).").optional(),
  secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, "Formato de cor inválido (HEX).").optional(),
  dimension: z.enum(["1:1", "3:4", "9:16"]),
});

export type FreeCreateFormValues = z.infer<typeof freeCreateSchema>;

interface FreeCreateFormProps {
  onSubmit: (data: FreeCreateFormValues) => void;
  isLoading: boolean;
  initialValues?: Partial<FreeCreateFormValues>;
}

export function FreeCreateForm({ onSubmit, isLoading, initialValues }: FreeCreateFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    watch,
    setValue,
  } = useForm<FreeCreateFormValues>({
    resolver: zodResolver(freeCreateSchema),
    defaultValues: {
      prompt: "",
      productImage: "",
      primaryColor: "#4f46e5",
      secondaryColor: "#f59e0b",
      dimension: "1:1",
      ...initialValues,
    },
    mode: "onChange",
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-20 md:pb-0">
      {/* Step 1: O que você quer criar? */}
      <div className="space-y-2">
        <Label htmlFor="prompt" className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">1</span>
          O que você quer que a IA crie?
        </Label>
        <p className="text-xs text-muted-foreground">
          Diga de forma simples a sua ideia de post. Ex: "Crie um post de promoção de hambúrguer para sexta-feira"
        </p>
        <Textarea
          id="prompt"
          placeholder="Digite aqui o que você quer..."
          className="w-full text-sm min-h-[100px] resize-y"
          {...register("prompt")}
        />
        {errors.prompt && (
          <p className="text-xs font-semibold text-destructive">{errors.prompt.message}</p>
        )}
      </div>

      {/* Step 2: Foto do Produto (Opcional) */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">2</span>
          Foto do Produto (Opcional)
        </Label>
        <p className="text-xs text-muted-foreground">
          Se você enviar uma foto do seu produto, a IA irá usá-la no post. Se não enviar, a IA irá ilustrar do zero.
        </p>
        <Controller
          name="productImage"
          control={control}
          render={({ field }) => (
            <ImageUploader
              value={field.value ? [field.value] : []}
              onChange={(urls) => field.onChange(urls[0] || "")}
              maxImages={1}
            />
          )}
        />
        {errors.productImage && (
          <p className="text-xs font-semibold text-destructive">{errors.productImage.message}</p>
        )}
      </div>

      {/* Step 3: Dimensões */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">3</span>
          Dimensões do Post
        </Label>
        <Controller
          name="dimension"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => field.onChange("1:1")}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${field.value === "1:1"
                  ? "border-primary bg-primary/5 text-primary shadow-sm font-semibold"
                  : "border-muted hover:border-muted-foreground/30 hover:bg-muted/30"
                  }`}
              >
                <div className="size-10 border-2 border-current rounded-md mb-1.5 flex items-center justify-center font-bold text-xs shrink-0 aspect-square">
                  1:1
                </div>
                <span className="text-xs font-semibold">Quadrado</span>
                <span className="text-[10px] text-muted-foreground">Feed (1:1)</span>
              </button>

              <button
                type="button"
                onClick={() => field.onChange("3:4")}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${field.value === "3:4"
                  ? "border-primary bg-primary/5 text-primary shadow-sm font-semibold"
                  : "border-muted hover:border-muted-foreground/30 hover:bg-muted/30"
                  }`}
              >
                <div className="w-7.5 h-10 border-2 border-current rounded-md mb-1.5 flex items-center justify-center font-bold text-xs shrink-0">
                  3:4
                </div>
                <span className="text-xs font-semibold">Retrato</span>
                <span className="text-[10px] text-muted-foreground">Feed (3:4)</span>
              </button>

              <button
                type="button"
                onClick={() => field.onChange("9:16")}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${field.value === "9:16"
                  ? "border-primary bg-primary/5 text-primary shadow-sm font-semibold"
                  : "border-muted hover:border-muted-foreground/30 hover:bg-muted/30"
                  }`}
              >
                <div className="w-5.5 h-10 border-2 border-current rounded-md mb-1.5 flex items-center justify-center font-bold text-xs shrink-0">
                  9:16
                </div>
                <span className="text-xs font-semibold">Vertical</span>
                <span className="text-[10px] text-muted-foreground">Stories (9:16)</span>
              </button>
            </div>
          )}
        />
        {errors.dimension && (
          <p className="text-xs font-semibold text-destructive">{errors.dimension.message}</p>
        )}
      </div>

      {/* Step 4: Cores da Marca (Opcional) */}
      <div className="space-y-4">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">4</span>
          Cores da Marca (Opcional)
        </Label>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">Cor Principal</span>
            <Controller
              name="primaryColor"
              control={control}
              render={({ field }) => (
                <ColorPicker
                  id="freePrimaryColor"
                  label="Cor Principal"
                  value={field.value || "#4f46e5"}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">Cor Secundária</span>
            <Controller
              name="secondaryColor"
              control={control}
              render={({ field }) => (
                <ColorPicker
                  id="freeSecondaryColor"
                  label="Cor Secundária"
                  value={field.value || "#f59e0b"}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </div>
      </div>

      {/* CTA Button */}
      <div className="fixed bottom-0 left-0 right-0 z-40 p-3 bg-background/90 backdrop-blur-md border-t border-border/40 shadow-xl md:relative md:bottom-auto md:left-auto md:right-auto md:z-auto md:p-0 md:bg-transparent md:border-none md:shadow-none">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 h-11 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold shadow-md hover:shadow-lg disabled:opacity-50 transition-all cursor-pointer"
        >
          <Sparkles className="size-4" />
          {isLoading ? "Criando Post..." : "Gerar com Criação Livre"}
        </button>
      </div>
    </form>
  );
}


