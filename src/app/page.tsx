"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, HelpCircle, LogOut, User as UserIcon } from "lucide-react";
import { toast } from "sonner";

import { PostForm, PostFormValues, EnhanceImageForm, EnhanceImageFormValues } from "@/components/PostForm";
import { ImagePreview } from "@/components/ImagePreview";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { generatePostAction, enhanceImageAction } from "@/app/actions/generate";
import { GeneratedPostResponse } from "@/types";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";

async function combineImagesIntoGrid(images: string[], dimension: "1:1" | "3:4" | "9:16"): Promise<string> {
  if (images.length === 0) return "";

  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      resolve(images[0] || "");
      return;
    }

    // Fill background with a clean white
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 1024, 1024);

    // Bounding box based on dimension
    let boxX = 0;
    let boxY = 0;
    let boxWidth = 1024;
    let boxHeight = 1024;

    if (dimension === "3:4") {
      boxWidth = 768;
      boxX = 128; // (1024 - 768) / 2
    } else if (dimension === "9:16") {
      boxWidth = 576;
      boxX = 224; // (1024 - 576) / 2
    }

    const loadedImages: HTMLImageElement[] = [];
    let loadedCount = 0;

    images.forEach((src, index) => {
      const img = new window.Image();
      img.onload = () => {
        loadedImages[index] = img;
        loadedCount++;
        if (loadedCount === images.length) {
          const count = images.length;
          let cols = 1;
          let rows = 1;

          if (count === 2) {
            cols = 2; rows = 1;
          } else if (count <= 4) {
            cols = 2; rows = 2;
          } else {
            cols = 3; rows = 2;
          }

          const cellWidth = boxWidth / cols;
          const cellHeight = boxHeight / rows;

          for (let i = 0; i < count; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = boxX + col * cellWidth;
            const y = boxY + row * cellHeight;

            const curImg = loadedImages[i];
            if (!curImg) continue;

            const imgWidth = curImg.width;
            const imgHeight = curImg.height;
            const ratio = Math.min(cellWidth / imgWidth, cellHeight / imgHeight) * 0.9; // 90% size for padding
            const drawWidth = imgWidth * ratio;
            const drawHeight = imgHeight * ratio;
            const drawX = x + (cellWidth - drawWidth) / 2;
            const drawY = y + (cellHeight - drawHeight) / 2;

            ctx.drawImage(curImg, drawX, drawY, drawWidth, drawHeight);
          }

          resolve(canvas.toDataURL("image/png"));
        }
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount === images.length) {
          resolve(images[0] || "");
        }
      };
      img.src = src;
    });
  });
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"create" | "enhance">("create");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GeneratedPostResponse | undefined>(undefined);
  const [savedFormValues, setSavedFormValues] = useState<Partial<PostFormValues> | undefined>(undefined);
  const [savedEnhanceValues, setSavedEnhanceValues] = useState<Partial<EnhanceImageFormValues> | undefined>(undefined);
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (user) {
        setUser(user);

        // Check if onboarding profile exists
        try {
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();

          if (error || !profile || !profile.instagram_profile) {
            router.push("/onboarding");
          }
        } catch (err) {
          console.error("Erro ao verificar onboarding:", err);
        }
      }
    });
  }, [supabase, router]);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        toast.error("Erro ao sair da conta: " + error.message);
      } else {
        toast.success("Sessão encerrada com sucesso!");
        window.location.href = "/login";
      }
    } catch (err) {
      toast.error("Erro inesperado ao sair.");
    }
  };

  const handleGenerate = async (data: PostFormValues) => {
    setIsGenerating(true);
    setResult(undefined);
    setSavedFormValues(data);

    try {
      let imagesToSend = [...data.productImages];
      if (imagesToSend.length > 1 || data.dimension !== "1:1") {
        try {
          const combined = await combineImagesIntoGrid(imagesToSend, data.dimension);
          if (imagesToSend.length > 1) {
            imagesToSend[0] = combined; // Replace first element with the combined grid image
          } else {
            imagesToSend = [combined];
          }
        } catch (e) {
          console.error("Erro ao combinar imagens no grid:", e);
        }
      }

      const response = await generatePostAction({
        productImages: JSON.stringify(imagesToSend),
        productName: data.productName || (data.products && data.products[0]?.name) || "",
        description: data.description || (data.products && data.products[0]?.description) || "",
        price: data.price || (data.products && data.products[0]?.price) || "",
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        cta: data.cta,
        templateId: data.templateId,
        hasHumanModel: data.hasHumanModel,
        humanModelGender: data.humanModelGender,
        products: data.products,
        dimension: data.dimension,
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

  const handleEnhance = async (data: EnhanceImageFormValues) => {
    setIsGenerating(true);
    setResult(undefined);
    setSavedEnhanceValues(data);

    try {
      const response = await enhanceImageAction({
        productImage: data.productImage,
        instructions: data.instructions,
        primaryColor: undefined,
        secondaryColor: undefined,
      });

      if (response.success && response.data) {
        setResult(response.data);
        toast.success("Imagem melhorada com sucesso!");
      } else {
        toast.error(response.error || "Falha ao melhorar a imagem.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Ocorreu um erro ao processar a melhoria da imagem.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateAgain = () => {
    if (activeTab === "create") {
      if (savedFormValues) {
        handleGenerate(savedFormValues as PostFormValues);
      } else {
        toast.error("Nenhuma configuração salva para gerar novamente.");
      }
    } else {
      if (savedEnhanceValues) {
        handleEnhance(savedEnhanceValues as EnhanceImageFormValues);
      } else {
        toast.error("Nenhuma imagem salva para melhorar novamente.");
      }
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

          {user && (
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-100 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800/50">
                <div className="flex items-center justify-center size-5 rounded-full bg-indigo-500 text-white text-[10px] font-bold">
                  {user.user_metadata?.full_name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-semibold text-stone-700 dark:text-stone-300 max-w-[150px] truncate">
                  {user.user_metadata?.full_name || user.email}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-xs font-bold text-stone-600 dark:text-stone-400 hover:text-red-500 dark:hover:text-red-400 transition-colors px-3 py-2 rounded-xl bg-stone-100/50 hover:bg-stone-100 dark:bg-stone-900/50 dark:hover:bg-stone-900 border cursor-pointer"
                title="Sair da Conta"
              >
                <LogOut className="size-3.5" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </div>
          )}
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
            Crie anúncios profissionais usando nossos templates ou simplesmente melhore uma foto existente do seu produto de forma independente.
          </p>
        </div>

        {/* Panel Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Inputs Form */}
          <div className="md:col-span-6 lg:col-span-7 bg-background border rounded-2xl p-5 sm:p-6 shadow-sm space-y-6">
            <div className="space-y-4">
              <div className="space-y-1 pb-4 border-b border-muted">
                <h2 className="text-lg font-bold tracking-tight">Configurações do Criativo</h2>
                <p className="text-xs text-muted-foreground">
                  Escolha criar um post completo ou apenas melhorar a aparência visual de uma foto de produto.
                </p>
              </div>

              {/* Tabs Selector */}
              <div className="grid grid-cols-2 p-1 bg-muted/20 border rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("create");
                    setResult(undefined);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTab === "create"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Criar Novo Post
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("enhance");
                    setResult(undefined);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTab === "enhance"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Melhorar Imagem
                </button>
              </div>
            </div>

            {activeTab === "create" ? (
              <PostForm
                onSubmit={handleGenerate}
                isLoading={isGenerating}
                initialValues={savedFormValues}
              />
            ) : (
              <EnhanceImageForm
                onSubmit={handleEnhance}
                isLoading={isGenerating}
                initialValues={savedEnhanceValues}
              />
            )}
          </div>

          {/* Right Panel: Preview Area */}
          <div className="md:col-span-6 lg:col-span-5 md:sticky md:top-20 space-y-4">
            <div className="bg-background border rounded-2xl p-5 sm:p-6 shadow-sm relative overflow-hidden min-h-[420px] flex flex-col justify-between">
              {/* Header inside Preview Box */}
              <div className="flex items-center justify-between pb-4 border-b border-muted mb-4">
                <h2 className="text-sm font-bold tracking-tight uppercase text-muted-foreground">
                  Preview do Resultado
                </h2>
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <HelpCircle className="size-3.5" />
                  <span>
                    {activeTab === "create"
                      ? savedFormValues?.dimension === "3:4"
                        ? "1080 x 1350 (Feed 3:4)"
                        : savedFormValues?.dimension === "9:16"
                        ? "1080 x 1920 (Stories 9:16)"
                        : "1080 x 1080 (Feed 1:1)"
                      : "1080 x 1080 (Melhorada)"}
                  </span>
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
                  dimension={activeTab === "create" ? (savedFormValues?.dimension || "1:1") : "1:1"}
                  productName={
                    activeTab === "create"
                      ? (savedFormValues?.productName || (savedFormValues?.products && savedFormValues.products[0]?.name) || "")
                      : "imagem-melhorada"
                  }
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
