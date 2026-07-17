"use client";

import React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ImageUploader } from "./ImageUploader";
import { TemplateSelector } from "./TemplateSelector";
import { ColorPicker } from "./ColorPicker";
import { GenerateButton } from "./GenerateButton";
import { TEMPLATES } from "@/lib/templates";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const postFormSchema = z.object({
  productImages: z.array(z.string()).min(1, "A foto do produto é obrigatória."),
  productName: z.string().min(2, "O nome do produto deve ter pelo menos 2 caracteres."),
  description: z.string().min(5, "A descrição deve ter pelo menos 5 caracteres."),
  price: z.string().min(1, "O preço é obrigatório."),
  primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, "Formato de cor inválido (HEX)."),
  secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, "Formato de cor inválido (HEX)."),
  cta: z.string().min(2, "O CTA deve ter pelo menos 2 caracteres."),
  templateId: z.string().min(1, "Selecione um template."),
  hasHumanModel: z.boolean(),
  humanModelGender: z.enum(["man", "woman"]).optional(),
}).superRefine((data, ctx) => {
  const template = TEMPLATES.find((t) => t.id === data.templateId);
  const category = template?.category || "Produto";
  let max = 1;
  if (category === "Promoção") {
    max = 6;
  } else if (category === "Datas") {
    max = 3;
  }

  if (data.productImages.length > max) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Para o template selecionado (${category}), o máximo de fotos permitido é ${max}.`,
      path: ["productImages"],
    });
  }
});

export type PostFormValues = z.infer<typeof postFormSchema>;

interface PostFormProps {
  onSubmit: (data: PostFormValues) => void;
  isLoading: boolean;
  initialValues?: Partial<PostFormValues>;
}

const DEFAULT_VALUES: PostFormValues = {
  productImages: [],
  productName: "",
  description: "",
  price: "",
  primaryColor: "#4f46e5", // Indigo 600
  secondaryColor: "#f59e0b", // Amber 500
  cta: "Compre agora",
  templateId: "minimalist",
  hasHumanModel: false,
  humanModelGender: "woman",
};

export function PostForm({ onSubmit, isLoading, initialValues }: PostFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    watch,
    setValue,
  } = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: { ...DEFAULT_VALUES, ...initialValues },
    mode: "onChange",
  });

  const hasHumanModel = watch("hasHumanModel");
  const templateId = watch("templateId");
  const productImages = watch("productImages");

  React.useEffect(() => {
    if (!templateId) return;
    const selectedTemplate = TEMPLATES.find((t) => t.id === templateId);
    const category = selectedTemplate?.category || "Produto";
    let max = 1;
    if (category === "Promoção") {
      max = 6;
    } else if (category === "Datas") {
      max = 3;
    }

    if (productImages && productImages.length > max) {
      setValue("productImages", productImages.slice(0, max));
    }
  }, [templateId, productImages, setValue]);

  const selectedTemplate = TEMPLATES.find((t) => t.id === templateId);
  const category = selectedTemplate?.category || "Produto";
  let maxImages = 1;
  if (category === "Promoção") {
    maxImages = 6;
  } else if (category === "Datas") {
    maxImages = 3;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Step 2: Choose Template */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">1</span>
          Escolha o Template
        </Label>
        <Controller
          name="templateId"
          control={control}
          render={({ field }) => (
            <TemplateSelector value={field.value} onChange={field.onChange} />
          )}
        />
        {errors.templateId && (
          <p className="text-xs font-semibold text-destructive">{errors.templateId.message}</p>
        )}
      </div>

      {/* Step 1: Upload Image */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">2</span>
          Fotos do Produto
        </Label>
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

      {/* Step 3: Product Info */}
      <div className="space-y-4">
        <Label className="text-sm font-semibold flex items-center gap-1.5">
          <span className="flex items-center justify-center size-5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">3</span>
          Informações do Post
        </Label>

        <Card className="border border-muted/60 bg-muted/10 shadow-none">
          <CardContent className="p-4 space-y-4">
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

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-xs font-medium">Descrição da Oferta</Label>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Brand Colors */}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Modelo Humano */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Modelo Humano</Label>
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
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="false">Não adicionar modelo</SelectItem>
                        <SelectItem value="true">Adicionar modelo humano</SelectItem>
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
              <Label htmlFor="cta" className="text-xs font-medium">CTA (Chamada para Ação)</Label>
              <Input
                id="cta"
                placeholder="Ex: Compre agora, Peça já, Saiba mais"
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
      <div className="pt-2">
        <GenerateButton isLoading={isLoading} />
      </div>
    </form>
  );
}
