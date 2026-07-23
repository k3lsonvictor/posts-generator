"use client";

import React, { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Image, Palette, FileText, Lightbulb } from "lucide-react";

interface LoadingOverlayProps {
  isLoading: boolean;
  statusText?: string;
}

const STAGES = [
  { progress: 15, icon: Image },
  { progress: 40, icon: Sparkles },
  { progress: 75, icon: Palette },
  { progress: 90, icon: FileText },
  { progress: 98, icon: Sparkles },
];

export const loadingTips = [
  "Removendo o fundo e destacando o produto...",
  "Sabia que posts com preços claros e visíveis vendem até 40% mais?",
  "Ajustando a iluminação e as sombras para um acabamento profissional...",
  "Dica de ouro: uma Chamada para Ação (CTA) clara aumenta os cliques na sua oferta.",
  "Harmonizando as cores da sua identidade visual com o template...",
  "Imagens com bom contraste atraem 3x mais atenção no feed do Instagram.",
  "Renderizando a tipografia e alinhando os textos com precisão...",
  "Dica: utilize fotos bem iluminadas para transmitir mais confiança na sua loja.",
  "Garantindo margens de segurança perfeitas para evitar cortes nos Stories...",
  "Aplicando os toques finais de qualidade no seu post..."
];

const CAROUSEL_IMAGES = [
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&w=800&q=80"
];

export function LoadingOverlay({ isLoading, statusText }: LoadingOverlayProps) {
  const [progress, setProgress] = useState(0);
  const [ActiveIcon, setActiveIcon] = useState<React.ComponentType<{ className?: string }>>(Sparkles);
  const [currentImgIdx, setCurrentImgIdx] = useState(0);
  
  const [tipIndex, setTipIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setTipIndex(0);
      setIsFading(false);
      return;
    }

    const tipInterval = setInterval(() => {
      setIsFading(true);
      setTimeout(() => {
        setTipIndex((prev) => (prev + 1) % loadingTips.length);
        setIsFading(false);
      }, 400);
    }, 5000);

    return () => clearInterval(tipInterval);
  }, [isLoading]);

  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => {
        setProgress(0);
        setActiveIcon(Sparkles);
        setCurrentImgIdx(0);
      }, 0);
      return () => clearTimeout(timer);
    }

    const startTimer = setTimeout(() => {
      setProgress(5);
      setActiveIcon(Image);
    }, 0);

    const carouselInterval = setInterval(() => {
      setCurrentImgIdx((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 3500);

    let currentProgress = 5;
    const interval = setInterval(() => {
      const currentStage = STAGES.find(
        (stage, idx) =>
          currentProgress < stage.progress &&
          (idx === 0 || currentProgress >= STAGES[idx - 1].progress)
      );

      if (currentStage) {
        setActiveIcon(currentStage.icon);
      }

      let increment = 1;
      if (currentProgress < 30) {
        increment = 3;
      } else if (currentProgress < 60) {
        increment = 2;
      } else if (currentProgress < 90) {
        increment = 1;
      } else if (currentProgress < 98) {
        increment = 0.2;
      } else {
        increment = 0;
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
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-[3px]" />
      </div>

      <div className="w-full max-w-md space-y-6 text-center z-10 relative">
        <div className="relative mx-auto flex items-center justify-center size-16 rounded-2xl bg-indigo-500/20 text-indigo-400 shadow-inner">
          <div className="absolute inset-0 size-full rounded-2xl bg-indigo-500/10 animate-ping opacity-70" />
          {ActiveIcon && <ActiveIcon className="size-8 animate-pulse" />}
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-bold tracking-tight text-white drop-shadow-sm flex items-center justify-center gap-2">
            <span>{statusText || "Sua arte está sendo criada"}</span>
            <Sparkles className="size-4 text-indigo-400 animate-spin" />
          </h3>
          
          <div className="min-h-[52px] flex items-center justify-center px-4 bg-slate-900/40 border border-slate-700/50 rounded-xl p-3 backdrop-blur-sm shadow-inner">
            <p
              className={`text-xs sm:text-sm font-medium text-slate-100 text-center leading-relaxed transition-all duration-500 flex items-center justify-center gap-2 ${
                isFading ? "opacity-0 scale-95 translate-y-1" : "opacity-100 scale-100 translate-y-0"
              }`}
            >
              <Lightbulb className="size-4 text-amber-400 shrink-0" />
              <span>{loadingTips[tipIndex]}</span>
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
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
