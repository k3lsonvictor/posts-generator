"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

interface GenerateButtonProps {
  isLoading: boolean;
  disabled?: boolean;
  text?: string;
}

export function GenerateButton({ isLoading, disabled, text }: GenerateButtonProps) {
  return (
    <Button
      type="submit"
      disabled={disabled || isLoading}
      className="w-full h-11 text-sm font-semibold rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer [&_svg]:size-4"
    >
      {isLoading ? (
        <>
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          {text ? "Gerando..." : "Gerando post com Inteligência Artificial..."}
        </>
      ) : (
        <>
          <Sparkles className="mr-2" />
          {text || "GERAR POST"}
        </>
      )}
    </Button>
  );
}
