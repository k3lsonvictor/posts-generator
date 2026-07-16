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

export function LoadingOverlay({ isLoading }: LoadingOverlayProps) {
  const [progress, setProgress] = useState(0);
  const [stageText, setStageText] = useState("Iniciando geração...");
  const [ActiveIcon, setActiveIcon] = useState<React.ComponentType<{ className?: string }>>(Sparkles);

  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => {
        setProgress(0);
        setStageText("Iniciando geração...");
        setActiveIcon(Sparkles);
      }, 0);
      return () => clearTimeout(timer);
    }

    const startTimer = setTimeout(() => {
      setProgress(5);
      setStageText("Processando imagem do produto...");
      setActiveIcon(Image);
    }, 0);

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
    };
  }, [isLoading]);

  if (!isLoading) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-md rounded-2xl p-6 transition-all duration-300 animate-in fade-in">
      <div className="w-full max-w-md space-y-6 text-center">
        {/* Animated Icon */}
        <div className="relative mx-auto flex items-center justify-center size-16 rounded-2xl bg-indigo-500/10 text-indigo-500 shadow-inner">
          <div className="absolute inset-0 size-full rounded-2xl bg-indigo-500/5 animate-ping opacity-70" />
          {ActiveIcon && <ActiveIcon className="size-8 animate-pulse" />}
        </div>

        {/* Text and Progress */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold tracking-tight text-foreground">
            Sua arte está sendo criada
          </h3>
          <p className="text-sm text-muted-foreground min-h-[40px] px-4">
            {stageText}
          </p>
        </div>

        <div className="space-y-1">
          <Progress value={progress} className="h-2 w-full bg-muted overflow-hidden" />
          <div className="flex justify-end">
            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
              {progress}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
