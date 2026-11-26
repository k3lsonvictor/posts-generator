"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, HelpCircle, LogOut, User as UserIcon, Upload, Image as ImageIcon, RefreshCw, Trash2, Check, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { PostForm, PostFormValues, EnhanceImageForm, EnhanceImageFormValues, RemoveBgForm, RemoveBgFormValues, VirtualModelForm, VirtualModelFormValues, FreeCreateForm, FreeCreateFormValues } from "@/components/PostForm";
import { ImagePreview } from "@/components/ImagePreview";
import { BatchPreview } from "@/components/BatchPreview";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import { generatePostAction, enhanceImageAction, removeBackgroundAction, dressVirtualModelAction, generateFreePostAction } from "@/app/actions/generate";
import { deleteUserLogoAction } from "@/app/actions/auth";
import { GeneratedPostResponse, BatchPostResult } from "@/types";
import { createClient } from "@/lib/supabase/client";
import { getGeneratorContext } from "@/lib/supabase/generator-context";
import { User } from "@supabase/supabase-js";
import { playSuccessSound } from "@/lib/audio";
import { makeBackgroundTransparent } from "@/lib/transparentBg";

async function overlayLogoOnPost(
  postImageUrl: string,
  logoUrl: string,
  dimension: "1:1" | "3:4" | "9:16",
  position: "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right" = "top-center",
  logoScale: number = 100,
  logoOffsetX: number = 0,
  logoOffsetY: number = 0
): Promise<string> {
  console.log(`[overlayLogoOnPost] Iniciado. Dimensão: ${dimension}, Posição: ${position}, Escala: ${logoScale}%, Offset: (${logoOffsetX}, ${logoOffsetY})`);
  if (!logoUrl) {
    console.log("[overlayLogoOnPost] Sem URL de logo definida.");
    return postImageUrl;
  }

  // Correct potential case-mismatch in bucket name (LOGOS -> logos) for existing databases
  const correctedLogoUrl = logoUrl.replace(/\/LOGOS\//g, "/logos/");
  console.log("[overlayLogoOnPost] URL da logo corrigida:", correctedLogoUrl);

  return new Promise((resolve) => {
    const postImg = new window.Image();
    const logoImg = new window.Image();
    let canvas: HTMLCanvasElement | null = null;

    const cleanup = () => {
      postImg.onload = null;
      postImg.onerror = null;
      postImg.src = "";
      logoImg.onload = null;
      logoImg.onerror = null;
      logoImg.src = "";
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
        canvas = null;
      }
    };

    postImg.crossOrigin = "anonymous";
    postImg.onload = () => {
      console.log("[overlayLogoOnPost] Imagem do post carregada com sucesso.");
      logoImg.crossOrigin = "anonymous";
      logoImg.onload = () => {
        console.log("[overlayLogoOnPost] Logo carregada com sucesso. Iniciando desenho no canvas.");
        canvas = document.createElement("canvas");
        canvas.width = postImg.naturalWidth;
        canvas.height = postImg.naturalHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          console.error("[overlayLogoOnPost] Falha ao obter contexto 2D do canvas.");
          cleanup();
          resolve(postImageUrl);
          return;
        }

        // Draw generated post image
        ctx.drawImage(postImg, 0, 0);

        // Determine size: based on base width of 140px scaled by logoScale percentage
        const baseLogoWidth = 140;
        const maxLogoWidth = (baseLogoWidth * logoScale) / 100;
        const scale = Math.min(maxLogoWidth / logoImg.width, 1);
        const logoWidth = logoImg.width * scale;
        const logoHeight = logoImg.height * scale;

        const marginX = (dimension === "1:1") ? 40 : 24;
        const marginY = dimension === "9:16"
          ? Math.round(canvas.height * 0.15)
          : dimension === "1:1" ? 40 : 24;

        let x = marginX;
        let y = marginY;

        // Calculate x based on horizontal alignment
        if (position === "top-center" || position === "bottom-center") {
          x = (canvas.width - logoWidth) / 2;
        } else if (position === "top-right" || position === "bottom-right") {
          x = canvas.width - logoWidth - marginX;
        }

        // Calculate y based on vertical alignment
        if (position.startsWith("bottom")) {
          y = canvas.height - logoHeight - marginY;
        }

        // Apply fine offsets
        x += logoOffsetX;
        y += logoOffsetY;

        console.log(`[overlayLogoOnPost] Desenhando logo em x=${x}, y=${y}. Tamanho da logo=${logoWidth}x${logoHeight}`);
        ctx.drawImage(logoImg, x, y, logoWidth, logoHeight);
        const resultUrl = canvas.toDataURL("image/png");
        cleanup();
        resolve(resultUrl);
      };
      logoImg.onerror = (e) => {
        console.error(`[overlayLogoOnPost] Erro ao carregar a logo para sobreposição (URL: ${correctedLogoUrl}):`, e);
        cleanup();
        resolve(postImageUrl);
      };
      if (correctedLogoUrl.startsWith("http")) {
        logoImg.src = `/api/download?url=${encodeURIComponent(correctedLogoUrl)}`;
      } else {
        logoImg.src = correctedLogoUrl;
      }
    };
    postImg.onerror = (e) => {
      console.error(`[overlayLogoOnPost] Erro ao carregar a imagem do post para sobreposição (URL: ${postImageUrl}):`, e);
      cleanup();
      resolve(postImageUrl);
    };
    if (postImageUrl.startsWith("http")) {
      postImg.src = `/api/download?url=${encodeURIComponent(postImageUrl)}`;
    } else {
      postImg.src = postImageUrl;
    }
  });
}

async function applyWatermark(postImageUrl: string, dimension: "1:1" | "3:4" | "9:16"): Promise<string> {
  return postImageUrl;
}

async function combineImagesIntoGrid(images: string[], dimension: "1:1" | "3:4" | "9:16"): Promise<string> {
  if (images.length === 0) return "";

  return new Promise((resolve) => {
    let canvas: HTMLCanvasElement | null = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");

    const loadedImages: HTMLImageElement[] = [];
    let loadedCount = 0;

    const cleanup = () => {
      loadedImages.forEach((img) => {
        if (img) {
          img.onload = null;
          img.onerror = null;
          img.src = "";
        }
      });
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
        canvas = null;
      }
    };

    if (!ctx) {
      cleanup();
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

    images.forEach((src, index) => {
      const img = new window.Image();
      loadedImages[index] = img;
      img.onload = () => {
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

            if (ctx) ctx.drawImage(curImg, drawX, drawY, drawWidth, drawHeight);
          }

          const resultUrl = canvas ? canvas.toDataURL("image/png") : "";
          cleanup();
          resolve(resultUrl);
        }
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount === images.length) {
          const fallback = images[0] || "";
          cleanup();
          resolve(fallback);
        }
      };
      img.src = src;
    });
  });
}

async function createCompositeImage(mainImageUrl: string, insetBase64: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const mainImg = new Image();
    const insetImg = new Image();

    mainImg.crossOrigin = "anonymous";
    insetImg.crossOrigin = "anonymous";

    let loadedCount = 0;
    const checkLoaded = () => {
      loadedCount++;
      if (loadedCount === 2) {
        const canvas = document.createElement("canvas");
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not get canvas context"));
          return;
        }

        // Draw main image (generated front view model)
        ctx.drawImage(mainImg, 0, 0, 1024, 1024);

        // Draw inset background block to make it distinct
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(724, 20, 280, 280);
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 4;
        ctx.strokeRect(724, 20, 280, 280);

        // Draw inset image (back clothing photo)
        ctx.drawImage(insetImg, 729, 25, 270, 270);

        resolve(canvas.toDataURL("image/png"));
      }
    };

    mainImg.onload = checkLoaded;
    insetImg.onload = checkLoaded;
    mainImg.onerror = () => reject(new Error("Failed to load front model image"));
    insetImg.onerror = () => reject(new Error("Failed to load back clothing image"));

    mainImg.src = mainImageUrl;
    insetImg.src = insetBase64;
  });
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<"create" | "free-create" | "enhance" | "bg-remove" | "virtual-model">("create");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GeneratedPostResponse | undefined>(undefined);
  const [batchResults, setBatchResults] = useState<BatchPostResult[]>([]);
  const [loadingStatusText, setLoadingStatusText] = useState<string>("");
  const [savedFormValues, setSavedFormValues] = useState<Partial<PostFormValues> | undefined>(undefined);
  const [savedEnhanceValues, setSavedEnhanceValues] = useState<Partial<EnhanceImageFormValues> | undefined>(undefined);
  const [savedVirtualModelValues, setSavedVirtualModelValues] = useState<Partial<VirtualModelFormValues> | undefined>(undefined);
  const [savedFreeCreateValues, setSavedFreeCreateValues] = useState<Partial<FreeCreateFormValues> | undefined>(undefined);
  const [userLogoUrl, setUserLogoUrl] = useState<string>("");
  const [rawImageUrl, setRawImageUrl] = useState<string>("");
  const [showLogo, setShowLogo] = useState<boolean>(true);
  const [logoPosition, setLogoPosition] = useState<
    "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"
  >("top-center");
  const [logoScale, setLogoScale] = useState<number>(100);
  const [logoOffsetX, setLogoOffsetX] = useState<number>(0);
  const [logoOffsetY, setLogoOffsetY] = useState<number>(0);
  const [logoToDelete, setLogoToDelete] = useState<string | null>(null);
  const [userCredits, setUserCredits] = useState<number | null>(null);
  const [isPlanActive, setIsPlanActive] = useState<boolean | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState<boolean>(false);
  const router = useRouter();

  const supabase = createClient();
  const queryClient = useQueryClient();

  // 1. Fetch user query
  const { data: user } = useQuery({
    queryKey: ["auth-user"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      return user;
    },
  });

  const userId = user?.id;

  // 2. Fetch product access, brand and credits from the normalized schema.
  const { data: generatorContext } = useQuery({
    queryKey: ["generator-context", userId],
    queryFn: async () => {
      if (!userId) return null;
      return getGeneratorContext(supabase, userId);
    },
    enabled: !!userId,
  });

  // 3. Fetch user logos query
  const { data: logos = [] } = useQuery({
    queryKey: ["user-logos", userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data: files, error } = await supabase.storage
        .from("logos")
        .list(`private/${userId}`, {
          limit: 50,
          sortBy: { column: "created_at", order: "desc" },
        });

      if (error) throw error;
      if (!files || files.length === 0) return [];

      return files
        .filter((file) => file.name && !file.name.startsWith("."))
        .map((file) => {
          const { data: { publicUrl } } = supabase.storage
            .from("logos")
            .getPublicUrl(`private/${userId}/${file.name}`);
          return publicUrl;
        });
    },
    enabled: !!userId,
  });

  // Computed displayed logos combining list and current preview
  const displayedLogos = React.useMemo(() => {
    const list = [...logos];
    if (userLogoUrl && !list.includes(userLogoUrl)) {
      list.unshift(userLogoUrl);
    }
    return Array.from(new Set(list));
  }, [logos, userLogoUrl]);

  // Redirect or configure settings once the generator context is fetched.
  useEffect(() => {
    if (user && generatorContext) {
      if (!generatorContext.brand?.instagramHandle) {
        router.push("/onboarding");
      } else if (
        generatorContext.accessStatus === "pending" ||
        !generatorContext.organizationId
      ) {
        router.push("/pending-approval");
      } else {
        const activeLogo = generatorContext.brand.logoPath;
        setUserLogoUrl(activeLogo);
        setUserCredits(generatorContext.credits);
        setIsPlanActive(generatorContext.isAccessActive);
        if (generatorContext.brand.primaryColor || generatorContext.brand.secondaryColor) {
          setSavedFormValues((prev) => ({
            ...prev,
            primaryColor: generatorContext.brand?.primaryColor || "#4f46e5",
            secondaryColor: generatorContext.brand?.secondaryColor || "#f59e0b",
          }));
        }
      }
    }
  }, [user, generatorContext, router]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("O logotipo deve ter no máximo 2MB.");
      return;
    }

    setIsUploadingLogo(true);
    try {
      const localUrl = URL.createObjectURL(file);
      setUserLogoUrl(localUrl);
      setShowLogo(true);

      if (user) {
        const fileExt = file.name.split(".").pop();
        const fileName = `${user.id}/logo-${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("logos")
          .upload(`private/${fileName}`, file, {
            upsert: true,
            cacheControl: "3600",
          });

        if (!uploadError) {
          const { data: { publicUrl } } = supabase.storage
            .from("logos")
            .getPublicUrl(`private/${fileName}`);

          setUserLogoUrl(publicUrl);

          if (!generatorContext?.brand) {
            throw new Error("Marca principal não encontrada.");
          }

          const { error: brandError } = await supabase
            .from("brands")
            .update({ logo_path: publicUrl, updated_at: new Date().toISOString() })
            .eq("id", generatorContext.brand.id);

          if (brandError) throw brandError;

          queryClient.invalidateQueries({ queryKey: ["generator-context", user.id] });
          queryClient.invalidateQueries({ queryKey: ["user-logos", user.id] });
        } else {
          console.warn("Aviso: Upload da logo no Supabase falhou, usando preview local:", uploadError.message);
        }
      }

      toast.success("Novo logotipo salvo com sucesso!");
    } catch (err) {
      console.error("Erro ao fazer upload do logotipo:", err);
      toast.error("Erro ao atualizar logotipo.");
    } finally {
      setIsUploadingLogo(false);
      e.target.value = "";
    }
  };

  const handleSelectLogo = async (url: string) => {
    setUserLogoUrl(url);
    setShowLogo(true);
    toast.success("Logotipo selecionado!");

    if (user && generatorContext?.brand) {
      try {
        const { error } = await supabase
          .from("brands")
          .update({ logo_path: url, updated_at: new Date().toISOString() })
          .eq("id", generatorContext.brand.id);

        if (error) throw error;

        queryClient.invalidateQueries({ queryKey: ["generator-context", user.id] });
      } catch (err) {
        console.error("Erro ao atualizar logo padrão do perfil:", err);
      }
    }
  };

  const [savingBusinessDescription, setSavingBusinessDescription] = useState(false);

  const saveBusinessDescription = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || !generatorContext?.brand || savingBusinessDescription) return;
    const description = String(new FormData(event.currentTarget).get("businessDescription") ?? "").trim();
    setSavingBusinessDescription(true);
    try {
      const { data, error } = await supabase.from("brands")
        .update({ business_description: description || null, updated_at: new Date().toISOString() })
        .eq("id", generatorContext.brand.id).select("id").maybeSingle();
      if (error || !data) throw error ?? new Error("A marca não foi atualizada.");
      await queryClient.invalidateQueries({ queryKey: ["generator-context", user.id] });
      toast.success("Descrição do negócio salva.");
    } catch {
      toast.error("Não foi possível salvar a descrição do negócio.");
    } finally {
      setSavingBusinessDescription(false);
    }
  };

  const handleDeleteLogoClick = (urlToDelete: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLogoToDelete(urlToDelete);
  };

  const confirmDeleteLogo = async () => {
    if (!logoToDelete) return;
    const url = logoToDelete;
    setLogoToDelete(null);

    try {
      if (userLogoUrl === url) {
        const remaining = displayedLogos.filter((u) => u !== url);
        const nextLogo = remaining[0] || "";
        setUserLogoUrl(nextLogo);
        if (!nextLogo) setShowLogo(false);
      }

      const res = await deleteUserLogoAction(url);
      if (!res.success) {
        console.error("Erro ao excluir logo:", res.error);
        toast.error(res.error || "Erro ao excluir logotipo.");
        return;
      }

      if (user) {
        queryClient.invalidateQueries({ queryKey: ["user-logos", user.id] });
        queryClient.invalidateQueries({ queryKey: ["generator-context", user.id] });
      }

      toast.success("Logotipo excluído permanentemente!");
    } catch (err) {
      console.error("Erro ao excluir logotipo:", err);
      toast.error("Erro ao excluir logotipo.");
    }
  };

  // Scroll suave automático para a área de preview centralizada no mobile quando iniciar a geração
  useEffect(() => {
    if (isGenerating && typeof window !== "undefined" && window.innerWidth < 768) {
      const previewElement = document.getElementById("preview-section");
      if (previewElement) {
        previewElement.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
      }
    }
  }, [isGenerating]);

  // Effect to dynamically redraw the logo when raw image or settings change (debounced for smooth slider adjustments)
  useEffect(() => {
    if (!rawImageUrl) return;

    let active = true;

    const timer = setTimeout(async () => {
      let finalImageUrl = rawImageUrl;
      const currentDimension = savedFormValues?.dimension || "3:4";

      if (showLogo && userLogoUrl) {
        try {
          finalImageUrl = await overlayLogoOnPost(
            rawImageUrl,
            userLogoUrl,
            currentDimension,
            logoPosition,
            logoScale,
            logoOffsetX,
            logoOffsetY
          );
        } catch (e) {
          console.error("Erro ao atualizar sobreposição de logotipo:", e);
        }
      }

      try {
        finalImageUrl = await applyWatermark(finalImageUrl, currentDimension);
      } catch (e) {
        console.error("Erro ao aplicar watermark:", e);
      }

      if (active) {
        setResult((prev) => prev ? { ...prev, imageUrl: finalImageUrl } : undefined);
      }
    }, 120);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [rawImageUrl, showLogo, logoPosition, logoScale, logoOffsetX, logoOffsetY, userLogoUrl, savedFormValues?.dimension]);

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
    setRawImageUrl("");
    setBatchResults([]);
    setSavedFormValues(data);

    if (typeof window !== "undefined" && window.innerWidth < 768) {
      const previewElement = document.getElementById("preview-section");
      if (previewElement) {
        previewElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    try {
      if (data.generationMode === "batch") {
        const totalItems = data.productImages.length;
        if (totalItems === 0) {
          toast.error("Envie pelo menos 1 imagem de produto para gerar o lote.");
          setIsGenerating(false);
          return;
        }

        if (userCredits !== null && userCredits < totalItems) {
          toast.error(
            `Créditos insuficientes: você possui ${userCredits} crédito(s), mas precisa de ${totalItems} créditos para gerar este lote.`
          );
          setIsGenerating(false);
          return;
        }

        const generatedBatchList: BatchPostResult[] = [];

        for (let i = 0; i < totalItems; i++) {
          const productImg = data.productImages[i];
          const prodInfo = data.products?.[i] || {
            name: data.productName || `Produto ${i + 1}`,
            price: data.price || "Consulte",
            description: data.description,
          };

          setLoadingStatusText(`Gerando post ${i + 1} de ${totalItems}: ${prodInfo.name}...`);

          let imageToSend = productImg;
          if (data.dimension !== "1:1") {
            try {
              imageToSend = await combineImagesIntoGrid([productImg], data.dimension);
            } catch (e) {
              console.error("Erro ao formatar dimensão do post:", e);
            }
          }

          const response = await generatePostAction({
            generationMode: "single",
            productImages: JSON.stringify([imageToSend]),
            productName: prodInfo.name,
            description: prodInfo.description || "",
            price: prodInfo.price,
            isWishPost: data.isWishPost,
            primaryColor: data.primaryColor,
            secondaryColor: data.secondaryColor,
            cta: data.cta,
            templateId: data.templateId,
            campaignTitle: data.campaignTitle,
            hasHumanModel: data.hasHumanModel,
            humanModelGender: data.humanModelGender,
            dimension: data.dimension,
          });

          if (response.success && response.data) {
            let finalImageUrl = response.data.imageUrl;
            if (showLogo && userLogoUrl) {
              try {
                finalImageUrl = await overlayLogoOnPost(
                  response.data.imageUrl,
                  userLogoUrl,
                  data.dimension,
                  logoPosition,
                  logoScale,
                  logoOffsetX,
                  logoOffsetY
                );
              } catch (err) {
                console.error("Erro ao aplicar logo em post do lote:", err);
              }
            }

            try {
              finalImageUrl = await applyWatermark(finalImageUrl, data.dimension);
            } catch (err) {
              console.error("Erro ao aplicar watermark no lote:", err);
            }

            const itemResult: BatchPostResult = {
              id: `batch-${Date.now()}-${i}`,
              productName: prodInfo.name,
              price: prodInfo.price,
              imageUrl: finalImageUrl,
              revisedPrompt: response.data.revisedPrompt,
            };

            generatedBatchList.push(itemResult);

            if (response.updatedCredits !== undefined) {
              setUserCredits(response.updatedCredits);
            }

            setRawImageUrl(finalImageUrl);
            setResult({
              imageUrl: finalImageUrl,
              revisedPrompt: response.data.revisedPrompt,
            });
          } else {
            toast.error(response.error || `Falha ao gerar post para "${prodInfo.name}".`);
          }
        }

        if (generatedBatchList.length > 0) {
          setBatchResults(generatedBatchList);
          playSuccessSound();
          toast.success(`Lote com ${generatedBatchList.length} post(s) gerado com sucesso!`);
        }
      } else {
        // Single Post Generation Mode
        let imagesToSend = [...data.productImages];
        if (imagesToSend.length > 1 || data.dimension !== "1:1") {
          try {
            const combined = await combineImagesIntoGrid(imagesToSend, data.dimension);
            if (imagesToSend.length > 1) {
              imagesToSend[0] = combined;
            } else {
              imagesToSend = [combined];
            }
          } catch (e) {
            console.error("Erro ao combinar imagens no grid:", e);
          }
        }

        setLoadingStatusText("Sua arte está sendo criada...");

        const response = await generatePostAction({
          generationMode: "single",
          productImages: JSON.stringify(imagesToSend),
          productName: data.productName || (data.products && data.products[0]?.name) || "",
          description: data.description || (data.products && data.products[0]?.description) || "",
          price: data.price || (data.products && data.products[0]?.price) || "",
          isWishPost: data.isWishPost,
          primaryColor: data.primaryColor,
          secondaryColor: data.secondaryColor,
          cta: data.cta,
          templateId: data.templateId,
          campaignTitle: data.campaignTitle,
          hasHumanModel: data.hasHumanModel,
          humanModelGender: data.humanModelGender,
          products: data.products,
          dimension: data.dimension,
        });

        if (response.success && response.data) {
          setRawImageUrl(response.data.imageUrl);
          setResult({
            imageUrl: response.data.imageUrl,
            revisedPrompt: response.data.revisedPrompt,
            tokenUsage: response.data.tokenUsage,
          });

          if (response.updatedCredits !== undefined) {
            setUserCredits(response.updatedCredits);
          }

          playSuccessSound();
          toast.success("Post gerado com sucesso!");
        } else {
          toast.error(response.error || "Falha ao gerar o post.");
        }
      }
    } catch (error) {
      console.error(error);
      toast.error("Ocorreu um erro ao processar a geração do post.");
    } finally {
      setIsGenerating(false);
      setLoadingStatusText("");
    }
  };

  const handleFreeCreate = async (data: FreeCreateFormValues) => {
    setIsGenerating(true);
    setResult(undefined);
    setRawImageUrl("");
    setBatchResults([]);
    setSavedFreeCreateValues(data);

    if (typeof window !== "undefined" && window.innerWidth < 768) {
      const previewElement = document.getElementById("preview-section");
      if (previewElement) {
        previewElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    try {
      setLoadingStatusText("Criando seu post...");

      let imageToSend = data.productImage || "";
      if (imageToSend && data.dimension !== "1:1") {
        try {
          imageToSend = await combineImagesIntoGrid([imageToSend], data.dimension);
        } catch (e) {
          console.error("Erro ao formatar dimensão do post:", e);
        }
      }

      const response = await generateFreePostAction({
        prompt: data.prompt,
        productImage: imageToSend || undefined,
        primaryColor: data.primaryColor,
        secondaryColor: data.secondaryColor,
        dimension: data.dimension,
      });

      if (response.success && response.data) {
        let finalImageUrl = response.data.imageUrl;
        if (showLogo && userLogoUrl) {
          try {
            finalImageUrl = await overlayLogoOnPost(
              response.data.imageUrl,
              userLogoUrl,
              data.dimension,
              logoPosition,
              logoScale,
              logoOffsetX,
              logoOffsetY
            );
          } catch (err) {
            console.error("Erro ao aplicar logo:", err);
          }
        }

        try {
          finalImageUrl = await applyWatermark(finalImageUrl, data.dimension);
        } catch (err) {
          console.error("Erro ao aplicar watermark:", err);
        }

        setRawImageUrl(finalImageUrl);
        setResult({
          imageUrl: finalImageUrl,
          revisedPrompt: response.data.revisedPrompt,
          tokenUsage: response.data.tokenUsage,
        });

        if (response.updatedCredits !== undefined) {
          setUserCredits(response.updatedCredits);
        }

        playSuccessSound();
        toast.success("Post gerado com sucesso!");
      } else {
        toast.error(response.error || "Falha ao gerar o post.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Ocorreu um erro ao processar a criação livre.");
    } finally {
      setIsGenerating(false);
      setLoadingStatusText("");
    }
  };

  const handleEnhance = async (data: EnhanceImageFormValues) => {
    setIsGenerating(true);
    setResult(undefined);
    setRawImageUrl("");
    setBatchResults([]);
    setSavedEnhanceValues(data);

    if (typeof window !== "undefined" && window.innerWidth < 768) {
      const previewElement = document.getElementById("preview-section");
      if (previewElement) {
        previewElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    try {
      const isBatchMode = data.generationMode === "batch";

      if (isBatchMode) {
        const images = data.productImages || [];
        if (images.length === 0) {
          toast.error("Envie pelo menos 1 imagem de produto para melhorar em lote.");
          setIsGenerating(false);
          return;
        }

        const totalItems = images.length;
        if (userCredits !== null && userCredits < totalItems) {
          toast.error(
            `Créditos insuficientes: você possui ${userCredits} crédito(s), mas precisa de ${totalItems} créditos para melhorar este lote.`
          );
          setIsGenerating(false);
          return;
        }

        const generatedBatchList: BatchPostResult[] = [];

        for (let i = 0; i < totalItems; i++) {
          const productImg = images[i];
          setLoadingStatusText(`Melhorando foto ${i + 1} de ${totalItems}...`);

          let imageToSend = productImg;
          if (data.dimension !== "1:1") {
            try {
              imageToSend = await combineImagesIntoGrid([productImg], data.dimension);
            } catch (e) {
              console.error("Erro ao formatar dimensão do post melhorado:", e);
            }
          }

          const response = await enhanceImageAction({
            productImage: imageToSend,
            instructions: data.instructions,
            primaryColor: undefined,
            secondaryColor: undefined,
            dimension: data.dimension,
          });

          if (response.success && response.data) {
            let finalImageUrl = response.data.imageUrl;
            if (showLogo && userLogoUrl) {
              try {
                finalImageUrl = await overlayLogoOnPost(
                  response.data.imageUrl,
                  userLogoUrl,
                  data.dimension,
                  logoPosition,
                  logoScale,
                  logoOffsetX,
                  logoOffsetY
                );
              } catch (err) {
                console.error("Erro ao aplicar logo na foto melhorada:", err);
              }
            }

            try {
              finalImageUrl = await applyWatermark(finalImageUrl, data.dimension);
            } catch (err) {
              console.error("Erro ao aplicar watermark na foto melhorada:", err);
            }

            const itemResult: BatchPostResult = {
              id: `batch-enhance-${Date.now()}-${i}`,
              productName: `Foto Melhorada ${i + 1}`,
              price: "",
              imageUrl: finalImageUrl,
              revisedPrompt: response.data.revisedPrompt,
            };

            generatedBatchList.push(itemResult);

            if (response.updatedCredits !== undefined) {
              setUserCredits(response.updatedCredits);
            }

            setRawImageUrl(finalImageUrl);
            setResult({
              imageUrl: finalImageUrl,
              revisedPrompt: response.data.revisedPrompt,
              tokenUsage: response.data.tokenUsage,
            });
          } else {
            toast.error(response.error || `Falha ao melhorar a foto ${i + 1}.`);
          }
        }

        if (generatedBatchList.length > 0) {
          setBatchResults(generatedBatchList);
          // Set the first item as the active result
          setResult({
            imageUrl: generatedBatchList[0].imageUrl,
            revisedPrompt: generatedBatchList[0].revisedPrompt,
          });
          setRawImageUrl(generatedBatchList[0].imageUrl);
          playSuccessSound();
          toast.success("Lote de imagens melhorado com sucesso!");
        }
      } else {
        setLoadingStatusText("Melhorando a qualidade da foto...");
        let imageToSend = data.productImage || "";
        if (data.dimension !== "1:1") {
          try {
            imageToSend = await combineImagesIntoGrid([imageToSend], data.dimension);
          } catch (e) {
            console.error("Erro ao formatar dimensão do post melhorado:", e);
          }
        }

        const response = await enhanceImageAction({
          productImage: imageToSend,
          instructions: data.instructions,
          primaryColor: undefined,
          secondaryColor: undefined,
          dimension: data.dimension,
        });

        if (response.success && response.data) {
          let finalImageUrl = response.data.imageUrl;
          if (showLogo && userLogoUrl) {
            try {
              finalImageUrl = await overlayLogoOnPost(
                response.data.imageUrl,
                userLogoUrl,
                data.dimension,
                logoPosition,
                logoScale,
                logoOffsetX,
                logoOffsetY
              );
            } catch (err) {
              console.error("Erro ao aplicar logo na foto melhorada:", err);
            }
          }

          try {
            finalImageUrl = await applyWatermark(finalImageUrl, data.dimension);
          } catch (err) {
            console.error("Erro ao aplicar watermark na foto melhorada:", err);
          }

          setRawImageUrl(finalImageUrl);
          setResult({
            imageUrl: finalImageUrl,
            revisedPrompt: response.data.revisedPrompt,
            tokenUsage: response.data.tokenUsage,
          });

          if (response.updatedCredits !== undefined) {
            setUserCredits(response.updatedCredits);
          }

          if (response.data.tokenUsage) {
            console.log("=========================================");
            console.log("📊 LOG DE CONSUMO DE TOKENS (ESTIMADO)");
            console.log(`- Caracteres do Prompt: ${response.data.tokenUsage.promptCharacters}`);
            console.log(`- Tokens de Prompt Estimados: ${response.data.tokenUsage.estimatedPromptTokens} tokens`);
            console.log(`- Quantidade de Imagens: ${response.data.tokenUsage.imagesCount}`);
            console.log(`- Custo Estimado: $${response.data.tokenUsage.estimatedCostUsd} USD`);
            console.log(`- Tempo de Geração: ${response.data.tokenUsage.elapsedTimeSeconds}s`);
            console.log("=========================================");
          }

          playSuccessSound();
          toast.success("Imagem melhorada com sucesso!");
        } else {
          toast.error(response.error || "Falha ao melhorar a imagem.");
        }
      }
    } catch (error) {
      console.error(error);
      toast.error("Ocorreu um erro ao processar a melhoria da imagem.");
    } finally {
      setIsGenerating(false);
      setLoadingStatusText("");
    }
  };

  const handleRemoveBg = async (data: RemoveBgFormValues) => {
    setIsGenerating(true);
    setResult(undefined);
    setRawImageUrl("");

    if (typeof window !== "undefined" && window.innerWidth < 768) {
      const previewElement = document.getElementById("preview-section");
      if (previewElement) {
        previewElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    try {
      const response = await removeBackgroundAction({
        productImage: data.productImage,
      });

      if (response.success && response.data) {
        // Converte a imagem isolada pela IA em um PNG com fundo transparente real (Canal Alfa)
        const transparentPng = await makeBackgroundTransparent(response.data.imageUrl);

        setResult({
          ...response.data,
          imageUrl: transparentPng,
        });

        if (response.updatedCredits !== undefined) {
          setUserCredits(response.updatedCredits);
        }

        playSuccessSound();
        toast.success("Fundo removido com sucesso!");
      } else {
        toast.error(response.error || "Falha ao remover o fundo da imagem.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Ocorreu um erro ao processar a remoção do fundo.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleVirtualModel = async (data: VirtualModelFormValues) => {
    setIsGenerating(true);
    setResult(undefined);
    setRawImageUrl("");
    setSavedVirtualModelValues(data);

    if (typeof window !== "undefined" && window.innerWidth < 768) {
      const previewElement = document.getElementById("preview-section");
      if (previewElement) {
        previewElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    try {
      // Step 1: Generate front view
      setLoadingStatusText("Vestindo modelo (Frente)...");
      const response = await dressVirtualModelAction({
        productImage: data.productImage,
        gender: data.gender,
        styleType: data.styleType,
        poseScenario: data.poseScenario,
      });

      if (response.success && response.data) {
        const frontImage = response.data.imageUrl;
        let finalResult = { ...response.data };

        if (response.updatedCredits !== undefined) {
          setUserCredits(response.updatedCredits);
        }

        // Step 2: Generate back view if requested
        if (data.generationView === "double" && data.productImageBack) {
          setLoadingStatusText("Criando referência de costas...");
          const compositeBase64 = await createCompositeImage(frontImage, data.productImageBack);

          setLoadingStatusText("Vestindo modelo (Costas)...");
          const responseBack = await dressVirtualModelAction({
            productImage: compositeBase64,
            gender: data.gender,
            styleType: data.styleType,
            poseScenario: data.poseScenario,
            isBackView: true,
          });

          if (responseBack.success && responseBack.data) {
            finalResult.imageUrlBack = responseBack.data.imageUrl;
            finalResult.revisedPromptBack = responseBack.data.revisedPrompt;

            if (responseBack.updatedCredits !== undefined) {
              setUserCredits(responseBack.updatedCredits);
            }

            if (responseBack.data.tokenUsage && finalResult.tokenUsage) {
              finalResult.tokenUsage.elapsedTimeSeconds += responseBack.data.tokenUsage.elapsedTimeSeconds;
              finalResult.tokenUsage.promptCharacters += responseBack.data.tokenUsage.promptCharacters;
              finalResult.tokenUsage.estimatedPromptTokens += responseBack.data.tokenUsage.estimatedPromptTokens;
              finalResult.tokenUsage.imagesCount += 1;
              finalResult.tokenUsage.estimatedCostUsd += 0.04;
            }
          } else {
            toast.error(responseBack.error || "Falha ao gerar o look de costas, exibindo apenas frente.");
          }
        }

        setResult(finalResult);
        playSuccessSound();
        toast.success(data.generationView === "double" ? "Look completo (Frente + Costas) gerado!" : "Modelo vestido com sucesso!");
      } else {
        toast.error(response.error || "Falha ao vestir o modelo virtual.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Ocorreu um erro ao processar o modelo virtual.");
    } finally {
      setIsGenerating(false);
      setLoadingStatusText("");
    }
  };

  const handleGenerateAgain = () => {
    if (activeTab === "create") {
      if (savedFormValues) {
        handleGenerate(savedFormValues as PostFormValues);
      } else {
        toast.error("Nenhuma configuração salva para gerar novamente.");
      }
    } else if (activeTab === "free-create") {
      if (savedFreeCreateValues) {
        handleFreeCreate(savedFreeCreateValues as FreeCreateFormValues);
      } else {
        toast.error("Nenhuma configuração livre salva para gerar novamente.");
      }
    } else if (activeTab === "virtual-model") {
      if (savedVirtualModelValues) {
        handleVirtualModel(savedVirtualModelValues as VirtualModelFormValues);
      } else {
        toast.error("Nenhuma configuração salva para vestir novamente.");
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
              <span className="text-sm font-bold tracking-tight">Promto IA</span>
              <span className="text-[10px] text-muted-foreground leading-none">MVP - Gerador de Posts</span>
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-4">
              {userCredits !== null && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 text-amber-700 dark:text-amber-400 text-xs font-bold shadow-sm">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                  </span>
                  <span>{userCredits} Créditos</span>
                </div>
              )}
              {isPlanActive !== null && (
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold shadow-sm ${isPlanActive
                  ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-400"
                  : "bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-400"
                  }`}>
                  <span className="relative flex h-2 w-2">
                    {isPlanActive && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    )}
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${isPlanActive ? "bg-emerald-500" : "bg-rose-500"}`}></span>
                  </span>
                  <span>{isPlanActive ? "Plano Ativo" : "Plano Inativo"}</span>
                </div>
              )}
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

      {generatorContext?.brand && (
        <details className="mx-auto my-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <summary className="w-fit cursor-pointer text-sm font-semibold">Meu negócio</summary>
          <form onSubmit={saveBusinessDescription} className="mt-3 max-w-xl space-y-2">
            <label htmlFor="business-description" className="block text-sm font-medium">Descrição do negócio</label>
            <p id="business-description-help" className="text-sm text-stone-600 dark:text-stone-400">
              Conte em até 300 caracteres o que você vende e quem costuma comprar. Isso ajuda o Promto a sugerir ideias pelo WhatsApp.
            </p>
            <textarea
              key={generatorContext.brand.id}
              id="business-description"
              name="businessDescription"
              aria-describedby="business-description-help"
              className="w-full rounded-lg border border-stone-300 bg-transparent p-2 text-sm dark:border-stone-700"
              defaultValue={generatorContext.brand.businessDescription}
              placeholder="Loja de bairro com foco em perfumes, presentes e utilitários do dia a dia."
              maxLength={300}
              rows={3}
            />
            <button type="submit" disabled={savingBusinessDescription} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
              {savingBusinessDescription ? "Salvando…" : "Salvar descrição"}
            </button>
          </form>
        </details>
      )}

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
                  Escolha criar um post completo, vestir modelos virtuais por IA, ou fazer melhorias rápidas em suas imagens.
                </p>
              </div>

              {/* Tabs Selector */}
              <div className="flex gap-2 overflow-x-auto pb-1 snap-x snap-mandatory md:grid md:grid-cols-5 md:gap-1 md:bg-muted/20 md:border md:rounded-xl md:p-1">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("create");
                    setResult(undefined);
                  }}
                  className={`flex-shrink-0 min-h-[44px] snap-start rounded-xl px-3 py-2 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeTab === "create"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                    } md:rounded-lg md:px-1 md:py-2`}
                >
                  Criar Post
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("free-create");
                    setResult(undefined);
                  }}
                  className={`flex-shrink-0 min-h-[44px] snap-start rounded-xl px-3 py-2 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeTab === "free-create"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                    } md:rounded-lg md:px-1 md:py-2`}
                >
                  Criação Livre
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("virtual-model");
                    setResult(undefined);
                  }}
                  className={`flex-shrink-0 min-h-[44px] snap-start rounded-xl px-3 py-2 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeTab === "virtual-model"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                    } md:rounded-lg md:px-1 md:py-2`}
                >
                  Modelo Virtual
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("enhance");
                    setResult(undefined);
                  }}
                  className={`flex-shrink-0 min-h-[44px] snap-start rounded-xl px-3 py-2 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeTab === "enhance"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                    } md:rounded-lg md:px-1 md:py-2`}
                >
                  Melhorar Foto
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("bg-remove");
                    setResult(undefined);
                  }}
                  className={`flex-shrink-0 min-h-[44px] snap-start rounded-xl px-3 py-2 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${activeTab === "bg-remove"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                    } md:rounded-lg md:px-1 md:py-2`}
                >
                  Remover Fundo
                </button>
              </div>
            </div>

            {activeTab === "create" ? (
              <PostForm
                onSubmit={handleGenerate}
                isLoading={isGenerating}
                initialValues={savedFormValues}
              />
            ) : activeTab === "free-create" ? (
              <FreeCreateForm
                onSubmit={handleFreeCreate}
                isLoading={isGenerating}
                initialValues={savedFreeCreateValues}
              />
            ) : activeTab === "virtual-model" ? (
              <VirtualModelForm
                onSubmit={handleVirtualModel}
                isLoading={isGenerating}
                initialValues={savedVirtualModelValues}
              />
            ) : activeTab === "enhance" ? (
              <EnhanceImageForm
                onSubmit={handleEnhance}
                isLoading={isGenerating}
                initialValues={savedEnhanceValues}
              />
            ) : (
              <RemoveBgForm
                onSubmit={handleRemoveBg}
                isLoading={isGenerating}
              />
            )}
          </div>

          {/* Right Panel: Preview Area */}
          <div id="preview-section" className="md:col-span-6 lg:col-span-5 md:sticky md:top-20 space-y-4 scroll-mt-24">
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
                        ? "1080 x 1440 (Feed 3:4)"
                        : savedFormValues?.dimension === "9:16"
                          ? "1080 x 1920 (Stories 9:16)"
                          : "1080 x 1080 (Feed 1:1)"
                      : activeTab === "free-create"
                        ? savedFreeCreateValues?.dimension === "3:4"
                          ? "1080 x 1440 (Feed 3:4)"
                          : savedFreeCreateValues?.dimension === "9:16"
                            ? "1080 x 1920 (Stories 9:16)"
                            : "1080 x 1080 (Feed 1:1)"
                        : activeTab === "enhance"
                          ? savedEnhanceValues?.dimension === "3:4"
                            ? "1080 x 1440 (Feed 3:4)"
                            : savedEnhanceValues?.dimension === "9:16"
                              ? "1080 x 1920 (Stories 9:16)"
                              : "1080 x 1080 (Feed 1:1)"
                          : activeTab === "virtual-model"
                            ? "1080 x 1080 (Modelo Virtual)"
                            : "1080 x 1080 (Sem Fundo)"}
                  </span>
                </div>
              </div>

              {/* Loader Overlay (only active when generating) */}
              <LoadingOverlay isLoading={isGenerating} statusText={loadingStatusText} />

              {/* Preview Content */}
              <div className="flex-1 flex flex-col justify-center space-y-6">
                {(activeTab === "create" || activeTab === "enhance") && batchResults.length > 0 && !isGenerating && (
                  <BatchPreview
                    results={batchResults}
                    dimension={activeTab === "create" ? (savedFormValues?.dimension || "3:4") : (savedEnhanceValues?.dimension || "1:1")}
                    onSelectResult={(item) => {
                      setResult({
                        imageUrl: item.imageUrl,
                        revisedPrompt: item.revisedPrompt,
                      });
                      setRawImageUrl(item.imageUrl);
                    }}
                  />
                )}

                {result?.imageUrlBack ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-muted-foreground text-center uppercase tracking-wider">Frente</div>
                      <ImagePreview
                        imageUrl={result.imageUrl}
                        revisedPrompt={result.revisedPrompt}
                        onGenerateAgain={handleGenerateAgain}
                        onModifyPrompt={handleModifyPrompt}
                        isGenerating={isGenerating}
                        dimension="3:4"
                        productName={`${activeTab === "create"
                            ? (savedFormValues?.productName || "peca")
                            : "modelo-virtual"
                          }-frente`}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-muted-foreground text-center uppercase tracking-wider">Costas</div>
                      <ImagePreview
                        imageUrl={result.imageUrlBack}
                        revisedPrompt={result.revisedPromptBack}
                        onGenerateAgain={handleGenerateAgain}
                        onModifyPrompt={handleModifyPrompt}
                        isGenerating={isGenerating}
                        dimension="3:4"
                        productName={`${activeTab === "create"
                            ? (savedFormValues?.productName || "peca")
                            : "modelo-virtual"
                          }-costas`}
                      />
                    </div>
                  </div>
                ) : (
                  <ImagePreview
                    imageUrl={result?.imageUrl}
                    revisedPrompt={result?.revisedPrompt}
                    onGenerateAgain={handleGenerateAgain}
                    onModifyPrompt={handleModifyPrompt}
                    isGenerating={isGenerating}
                    dimension={activeTab === "create" ? (savedFormValues?.dimension || "3:4") : activeTab === "free-create" ? (savedFreeCreateValues?.dimension || "1:1") : activeTab === "enhance" ? (savedEnhanceValues?.dimension || "1:1") : "3:4"}
                    productName={
                      activeTab === "create"
                        ? (savedFormValues?.productName || (savedFormValues?.products && savedFormValues.products[0]?.name) || "")
                        : activeTab === "free-create"
                          ? "criacao-livre"
                          : activeTab === "enhance"
                            ? "imagem-melhorada"
                            : activeTab === "virtual-model"
                              ? "modelo-virtual"
                              : "imagem-sem-fundo"
                    }
                  />
                )}
              </div>
            </div>

            {/* Logo Controls */}
            {(activeTab === "create" || activeTab === "free-create" || activeTab === "enhance") && (
              <div className="bg-background border rounded-2xl p-4 sm:p-5 shadow-sm space-y-4 animate-fade-in">
                <div className="flex items-center justify-between pb-3 border-b border-muted">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="size-4 text-indigo-600 dark:text-indigo-400" />
                    <h3 className="text-xs font-bold tracking-tight uppercase text-muted-foreground">
                      Ajustes de Logotipo
                    </h3>
                  </div>
                  {userLogoUrl && (
                    <div className="flex border rounded-xl overflow-hidden shrink-0">
                      <button
                        type="button"
                        onClick={() => setShowLogo(true)}
                        className={`px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all ${showLogo
                          ? "bg-stone-900 text-stone-50 dark:bg-stone-50 dark:text-stone-950 shadow-sm"
                          : "bg-muted/30 hover:bg-muted text-muted-foreground"
                          }`}
                      >
                        Exibir
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowLogo(false)}
                        className={`px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all ${!showLogo
                          ? "bg-stone-900 text-stone-50 dark:bg-stone-50 dark:text-stone-950 shadow-sm"
                          : "bg-muted/30 hover:bg-muted text-muted-foreground"
                          }`}
                      >
                        Ocultar
                      </button>
                    </div>
                  )}
                </div>

                {/* Current Logo & Upload Control */}
                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-muted/30 border border-muted/50">
                  <div className="flex items-center gap-3 overflow-hidden">
                    {userLogoUrl ? (
                      <div className="relative size-10 rounded-lg border bg-stone-900/10 dark:bg-stone-100/10 flex items-center justify-center overflow-hidden shrink-0">
                        <img
                          src={userLogoUrl}
                          alt="Logo da marca"
                          className="max-h-full max-w-full object-contain p-0.5"
                        />
                      </div>
                    ) : (
                      <div className="size-10 rounded-lg border border-dashed flex items-center justify-center bg-muted/20 text-muted-foreground shrink-0">
                        <ImageIcon className="size-4" />
                      </div>
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-foreground truncate">
                        {userLogoUrl ? "Logotipo Ativo" : "Nenhum logo configurado"}
                      </span>
                      <span className="text-[11px] text-muted-foreground truncate">
                        {userLogoUrl ? "PNG com fundo transparente" : "Envie o logo da sua marca"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <label
                      htmlFor="logo-file-upload"
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border bg-background hover:bg-muted cursor-pointer transition-all shadow-sm ${isUploadingLogo ? "opacity-50 pointer-events-none" : ""
                        }`}
                    >
                      {isUploadingLogo ? (
                        <RefreshCw className="size-3.5 animate-spin text-indigo-600 dark:text-indigo-400" />
                      ) : (
                        <Upload className="size-3.5 text-indigo-600 dark:text-indigo-400" />
                      )}
                      <span>{userLogoUrl ? "Trocar Logo" : "Enviar Logo"}</span>
                    </label>
                    <input
                      id="logo-file-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleLogoUpload}
                      disabled={isUploadingLogo}
                    />
                    {userLogoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setUserLogoUrl("");
                          setShowLogo(false);
                          toast.info("Logotipo removido.");
                        }}
                        className="p-1.5 text-xs text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
                        title="Remover logotipo"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Galeria de Logos Disponíveis */}
                {displayedLogos.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-muted-foreground uppercase">
                        Sua Galeria de Logos ({displayedLogos.length})
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        Clique para selecionar
                      </span>
                    </div>

                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-36 overflow-y-auto p-1 border rounded-xl bg-muted/20">
                      {displayedLogos.map((url, idx) => {
                        const isSelected = userLogoUrl === url && showLogo;
                        return (
                          <div
                            key={url + idx}
                            onClick={() => handleSelectLogo(url)}
                            className={`group relative aspect-square rounded-xl border bg-stone-900/10 dark:bg-stone-100/10 flex items-center justify-center p-1.5 cursor-pointer transition-all ${isSelected
                              ? "border-indigo-600 ring-2 ring-indigo-600/40 bg-indigo-50/30 dark:bg-indigo-950/30 shadow-sm"
                              : "border-muted/80 hover:border-indigo-400 hover:bg-muted/50"
                              }`}
                            title="Selecionar esta logo"
                          >
                            <img
                              src={url}
                              alt={`Logo ${idx + 1}`}
                              className="max-h-full max-w-full object-contain"
                            />

                            {/* Selection Check Badge */}
                            {isSelected && (
                              <div className="absolute -top-1 -right-1 size-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow">
                                <Check className="size-2.5 stroke-[3]" />
                              </div>
                            )}

                            {/* Delete button on hover */}
                            <button
                              type="button"
                              onClick={(e) => handleDeleteLogoClick(url, e)}
                              className="absolute top-0.5 right-0.5 p-1 bg-red-600 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700 shadow"
                              title="Excluir logo"
                            >
                              <Trash2 className="size-2.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {showLogo && userLogoUrl && (
                  <div className="space-y-4 pt-1">
                    <div className="space-y-2">
                      <span className="text-[11px] font-semibold text-muted-foreground block uppercase">
                        Posição do Logotipo
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: "top-left", label: "Top Esq." },
                          { id: "top-center", label: "Top Centro" },
                          { id: "top-right", label: "Top Dir." },
                          { id: "bottom-left", label: "Base Esq." },
                          { id: "bottom-center", label: "Base Centro" },
                          { id: "bottom-right", label: "Base Dir." },
                        ].map((pos) => (
                          <button
                            key={pos.id}
                            type="button"
                            onClick={() => setLogoPosition(pos.id as any)}
                            className={`px-2 py-2 rounded-xl border text-[10px] font-semibold text-center transition-all cursor-pointer ${logoPosition === pos.id
                              ? "border-indigo-600 bg-indigo-50/50 text-indigo-600 dark:border-indigo-500 dark:bg-indigo-950/20 dark:text-indigo-400 font-bold shadow-sm"
                              : "border-muted hover:border-muted-foreground/30 hover:bg-muted/30"
                              }`}
                          >
                            {pos.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-2 border-t border-muted/50">
                      <span className="text-[11px] font-semibold text-muted-foreground uppercase">
                        Tamanho da Logo
                      </span>
                      <div className="flex items-center border border-muted rounded-xl overflow-hidden shrink-0 bg-muted/10">
                        <button
                          type="button"
                          onClick={() => setLogoScale((prev) => Math.max(50, prev - 10))}
                          disabled={logoScale <= 50}
                          className="px-3 py-1.5 text-xs font-bold hover:bg-muted/50 cursor-pointer transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          -
                        </button>
                        <span className="px-3 text-xs font-semibold select-none min-w-[50px] text-center">
                          {logoScale}%
                        </span>
                        <button
                          type="button"
                          onClick={() => setLogoScale((prev) => Math.min(200, prev + 10))}
                          disabled={logoScale >= 200}
                          className="px-3 py-1.5 text-xs font-bold hover:bg-muted/50 cursor-pointer transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Ajuste Fino Eixos X e Y */}
                    <div className="space-y-3 pt-3 border-t border-muted/50">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-muted-foreground uppercase">
                          Ajuste Fino (Eixos X / Y)
                        </span>
                        {(logoOffsetX !== 0 || logoOffsetY !== 0) && (
                          <button
                            type="button"
                            onClick={() => {
                              setLogoOffsetX(0);
                              setLogoOffsetY(0);
                            }}
                            className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer font-semibold"
                          >
                            Resetar Offsets
                          </button>
                        )}
                      </div>

                      {/* Eixo X */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground font-medium">Eixo X (Horizontal)</span>
                          <span className="font-semibold text-[11px] font-mono">{logoOffsetX > 0 ? `+${logoOffsetX}px` : `${logoOffsetX}px`}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setLogoOffsetX((prev) => Math.max(-200, prev - 5))}
                            className="px-2 py-1 text-xs font-bold border rounded-lg hover:bg-muted/50 cursor-pointer select-none transition-all"
                          >
                            -
                          </button>
                          <input
                            type="range"
                            min={-200}
                            max={200}
                            step={1}
                            value={logoOffsetX}
                            onChange={(e) => setLogoOffsetX(Number(e.target.value))}
                            className="flex-1 accent-indigo-600 dark:accent-indigo-400 cursor-pointer h-1.5 bg-muted rounded-lg appearance-none"
                          />
                          <button
                            type="button"
                            onClick={() => setLogoOffsetX((prev) => Math.min(200, prev + 5))}
                            className="px-2 py-1 text-xs font-bold border rounded-lg hover:bg-muted/50 cursor-pointer select-none transition-all"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Eixo Y */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground font-medium">Eixo Y (Vertical)</span>
                          <span className="font-semibold text-[11px] font-mono">{logoOffsetY > 0 ? `+${logoOffsetY}px` : `${logoOffsetY}px`}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setLogoOffsetY((prev) => Math.max(-200, prev - 5))}
                            className="px-2 py-1 text-xs font-bold border rounded-lg hover:bg-muted/50 cursor-pointer select-none transition-all"
                          >
                            -
                          </button>
                          <input
                            type="range"
                            min={-200}
                            max={200}
                            step={1}
                            value={logoOffsetY}
                            onChange={(e) => setLogoOffsetY(Number(e.target.value))}
                            className="flex-1 accent-indigo-600 dark:accent-indigo-400 cursor-pointer h-1.5 bg-muted rounded-lg appearance-none"
                          />
                          <button
                            type="button"
                            onClick={() => setLogoOffsetY((prev) => Math.min(200, prev + 5))}
                            className="px-2 py-1 text-xs font-bold border rounded-lg hover:bg-muted/50 cursor-pointer select-none transition-all"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal de Confirmação de Exclusão de Logo */}
      {logoToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-background border border-stone-200 dark:border-stone-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Excluir Logotipo?
                </h3>
                <p className="text-xs text-muted-foreground">
                  Esta ação é irreversível.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-muted/30 border border-muted/50 flex items-center gap-3">
              <div className="size-12 rounded-lg border bg-stone-900/10 dark:bg-stone-100/10 flex items-center justify-center overflow-hidden shrink-0">
                <img src={logoToDelete} alt="Logo a ser excluído" className="max-h-full max-w-full object-contain p-1" />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Este logotipo será excluído permanentemente do sistema e do armazenamento do seu banco de dados.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setLogoToDelete(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-muted bg-background hover:bg-muted cursor-pointer transition-all"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmDeleteLogo}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-red-600 hover:bg-red-700 text-white cursor-pointer transition-all shadow-sm flex items-center gap-1.5"
              >
                <Trash2 className="size-3.5" />
                <span>Sim, Excluir</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t py-6 mt-12 bg-background">
        <div className="container max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Promto IA. Desenvolvido para validação de MVP.</p>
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
