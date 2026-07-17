"use client";

import React, { useState } from "react";
import { Sparkles, HelpCircle } from "lucide-react";
import { toast } from "sonner";

import { PostForm, PostFormValues } from "@/components/PostForm";
import { ImagePreview } from "@/components/ImagePreview";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { generatePostAction } from "@/app/actions/generate";
import { GeneratedPostResponse } from "@/types";

export default function Home() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GeneratedPostResponse | undefined>(undefined);
  const [savedFormValues, setSavedFormValues] = useState<Partial<PostFormValues> | undefined>(undefined);

  const handleGenerate = async (data: PostFormValues) => {
    setIsGenerating(true);
    setResult(undefined);
    setSavedFormValues(data);

    try {
      const response = await generatePostAction({
        productImages: data.productImages,
        productName: data.productName,
        description: data.description,
        price: data.price,
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        cta: data.cta,
        templateId: data.templateId,
        hasHumanModel: data.hasHumanModel,
        humanModelGender: data.humanModelGender,
      });

      if (response.success && response.data) {
        setResult(response.data);
        toast.success("Post gerado com sucesso!");
      } else {
        toast.error(response.error || "Falha ao gerar o post.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Ocorreu um erro ao processar a geração do post.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateAgain = () => {
    if (savedFormValues) {
      handleGenerate(savedFormValues as PostFormValues);
    } else {
      toast.error("Nenhuma configuração salva para gerar novamente.");
    }
  };

  const handleModifyPrompt = () => {
    // Just reset result so the form is visible/editable again
    setResult(undefined);
    toast.info("Você pode ajustar os campos e gerar novamente.");
  };

  return (
    <div className="flex flex-col min-h-screen bg-stone-50/50 dark:bg-stone-950">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-md">
        <div className="container max-w-7xl mx-auto flex h-14 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center size-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md">
              <Sparkles className="size-4.5 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight">PostGen IA</span>
              <span className="text-[10px] text-muted-foreground leading-none">MVP - Gerador de Posts</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <span className="inline-flex items-center rounded-full bg-indigo-500/10 px-2 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              GPT-Image + GPT-4o
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 container max-w-7xl mx-auto py-8 px-4 sm:px-6">
        {/* Intro Banner */}
        <div className="mb-8 space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-stone-900 via-indigo-950 to-stone-900 dark:from-stone-100 dark:to-stone-300 bg-clip-text text-transparent">
            Crie anúncios de alta conversão para o Instagram
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
            Faça upload da foto do seu produto, preencha os dados e deixe que a nossa Inteligência Artificial gere um criativo profissional, harmonizado com a identidade visual da sua marca.
          </p>
        </div>

        {/* Panel Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Inputs Form */}
          <div className="md:col-span-6 lg:col-span-7 bg-background border rounded-2xl p-5 sm:p-6 shadow-sm space-y-6">
            <div className="space-y-1 pb-4 border-b border-muted">
              <h2 className="text-lg font-bold tracking-tight">Configurações do Anúncio</h2>
              <p className="text-xs text-muted-foreground">
                Forneça os detalhes e personalize a aparência do post gerado.
              </p>
            </div>
            <PostForm
              onSubmit={handleGenerate}
              isLoading={isGenerating}
              initialValues={savedFormValues}
            />
          </div>

          {/* Right Panel: Preview Area */}
          <div className="md:col-span-6 lg:col-span-5 md:sticky md:top-20 space-y-4">
            <div className="bg-background border rounded-2xl p-5 sm:p-6 shadow-sm relative overflow-hidden min-h-[420px] flex flex-col justify-between">
              {/* Header inside Preview Box */}
              <div className="flex items-center justify-between pb-4 border-b border-muted mb-4">
                <h2 className="text-sm font-bold tracking-tight uppercase text-muted-foreground">
                  Preview do Post
                </h2>
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <HelpCircle className="size-3.5" />
                  <span>1080 x 1080 (Instagram)</span>
                </div>
              </div>

              {/* Loader Overlay (only active when generating) */}
              <LoadingOverlay isLoading={isGenerating} />

              {/* Preview Content */}
              <div className="flex-1 flex flex-col justify-center">
                <ImagePreview
                  imageUrl={result?.imageUrl}
                  revisedPrompt={result?.revisedPrompt}
                  onGenerateAgain={handleGenerateAgain}
                  onModifyPrompt={handleModifyPrompt}
                  isGenerating={isGenerating}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-6 mt-12 bg-background">
        <div className="container max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} PostGen IA. Desenvolvido para validação de MVP.</p>
          <div className="flex gap-4">
            <span>Next.js 16 App Router</span>
            <span>•</span>
            <span>OpenAI API</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
