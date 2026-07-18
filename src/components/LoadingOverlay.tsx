"use client";

import React, { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Image, Palette, FileText } from "lucide-react";

interface LoadingOverlayProps {
  isLoading: boolean;
}

const STAGES = [
  { progress: 15, text: "Processando imagem do produto...", icon: Image },
  { progress: 40, text: "Gerando prompt do designer otimizado...", icon: Sparkles },
  { progress: 75, text: "Criando post publicitário com GPT Image 2...", icon: Palette },
  { progress: 90, text: "Renderizando textos e ajustando tipografia...", icon: FileText },
  { progress: 98, text: "Aplicando cores da marca e finalizando imagem...", icon: Sparkles },
];

const CAROUSEL_IMAGES = [
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=800&q=80"
];

export function LoadingOverlay({ isLoading }: LoadingOverlayProps) {
  const [progress, setProgress] = useState(0);
  const [stageText, setStageText] = useState("Iniciando geração...");
  const [ActiveIcon, setActiveIcon] = useState<React.ComponentType<{ className?: string }>>(Sparkles);
  const [currentImgIdx, setCurrentImgIdx] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => {
        setProgress(0);
        setStageText("Iniciando geração...");
        setActiveIcon(Sparkles);
        setCurrentImgIdx(0);
      }, 0);
      return () => clearTimeout(timer);
    }

    const startTimer = setTimeout(() => {
      setProgress(5);
      setStageText("Processando imagem do produto...");
      setActiveIcon(Image);
    }, 0);

    // Transiciona as imagens de exemplo a cada 3.5 segundos
    const carouselInterval = setInterval(() => {
      setCurrentImgIdx((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 3500);

    let currentProgress = 5;
    const interval = setInterval(() => {
      // Find current stage based on progress
      const currentStage = STAGES.find(
        (stage, idx) =>
          currentProgress < stage.progress &&
          (idx === 0 || currentProgress >= STAGES[idx - 1].progress)
      );

      if (currentStage) {
        setStageText(currentStage.text);
        setActiveIcon(currentStage.icon);
      }

      // Slower increments as progress gets higher
      let increment = 1;
      if (currentProgress < 30) {
        increment = 3;
      } else if (currentProgress < 60) {
        increment = 2;
      } else if (currentProgress < 90) {
        increment = 1;
      } else if (currentProgress < 98) {
        increment = 0.2; // Very slow at the end
      } else {
        increment = 0; // Freeze at 99% until complete
      }

      currentProgress = Math.min(currentProgress + increment, 99);
      setProgress(Math.floor(currentProgress));
    }, 150);

    return () => {
      clearTimeout(startTimer);
      clearInterval(interval);
      clearInterval(carouselInterval);
    };
  }, [isLoading]);

  if (!isLoading) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center rounded-2xl overflow-hidden p-6 transition-all duration-300 animate-in fade-in">
      {/* Carrossel de imagens inspiradoras em background */}
      <div className="absolute inset-0 z-0 select-none pointer-events-none">
        {CAROUSEL_IMAGES.map((img, idx) => (
          <div
            key={img}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === currentImgIdx ? "opacity-100" : "opacity-0"
            }`}
          >
            <img
              src={img}
              alt={`Inspiração de post ${idx + 1}`}
              className={`absolute inset-0 w-full h-full object-cover transition-transform ease-linear ${
                idx === currentImgIdx ? "scale-105 duration-[3500ms]" : "scale-100 duration-0"
              }`}
            />
          </div>
        ))}
        {/* Overlay escuro de alta legibilidade com desfoque de fundo */}
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-[3px]" />
      </div>

      <div className="w-full max-w-md space-y-6 text-center z-10 relative">
        {/* Animated Icon */}
        <div className="relative mx-auto flex items-center justify-center size-16 rounded-2xl bg-indigo-500/20 text-indigo-400 shadow-inner">
          <div className="absolute inset-0 size-full rounded-2xl bg-indigo-500/10 animate-ping opacity-70" />
          {ActiveIcon && <ActiveIcon className="size-8 animate-pulse" />}
        </div>

        {/* Text and Progress */}
        <div className="space-y-3">
          <h3 className="text-lg font-bold tracking-tight text-white drop-shadow-sm">
            Sua arte está sendo criada
          </h3>
          <p className="text-sm text-slate-200 min-h-[40px] px-4 font-medium drop-shadow-sm">
            {stageText}
          </p>
        </div>

        <div className="space-y-1">
          <Progress value={progress} className="h-2 w-full bg-slate-800/80 overflow-hidden" />
          <div className="flex justify-between items-center text-[10px] sm:text-xs">
            <span className="text-slate-400 italic">
              Inspire-se nos exemplos ao fundo...
            </span>
            <span className="font-mono font-bold text-indigo-400 drop-shadow-sm">
              {progress}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
