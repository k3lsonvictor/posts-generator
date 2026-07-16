"use client";

import React from "react";
import { TEMPLATES } from "@/lib/templates";
import { Template } from "@/types";
import { Check } from "lucide-react";

interface TemplateSelectorProps {
  value: string;
  onChange: (id: string) => void;
}

export function TemplateSelector({ value, onChange }: TemplateSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {TEMPLATES.map((template) => {
          const isSelected = template.id === value;
          return (
            <div
              key={template.id}
              onClick={() => onChange(template.id)}
              className={`relative flex flex-col justify-between cursor-pointer rounded-xl border-2 p-4 transition-all hover:shadow-sm ${
                isSelected
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-muted hover:border-muted-foreground/30 bg-card"
              }`}
            >
              {isSelected && (
                <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-0.5 z-10">
                  <Check className="size-3" />
                </div>
              )}
              
              <div className="space-y-2">
                {/* Visual Thumbnail Simulator */}
                <div className={`w-full h-24 rounded-lg flex flex-col items-center justify-center p-2 text-center relative overflow-hidden shadow-inner ${template.previewColor}`}>
                  {/* Subtle decorative patterns based on template */}
                  {template.id === "minimalist" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-between p-3 opacity-60">
                      <div className="text-[6px] tracking-[0.2em] uppercase font-light">MINIMAL</div>
                      <div className="w-8 h-8 rounded bg-stone-200 border border-stone-300 shadow-sm" />
                      <div className="text-[6px] font-bold">R$ 99,90</div>
                    </div>
                  )}
                  {template.id === "elegant" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-between p-3 bg-gradient-to-b from-slate-900 to-black opacity-90 text-amber-100">
                      <div className="absolute inset-0 border border-amber-500/20 m-1 rounded-sm" />
                      <div className="text-[6px] font-serif tracking-widest uppercase italic text-amber-400">Premium</div>
                      <div className="w-7 h-7 rounded-full bg-slate-800 border border-amber-500/30 shadow-md" />
                      <div className="text-[6px] font-serif text-amber-200">Sofisticação</div>
                    </div>
                  )}
                  {template.id === "promo" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-2 bg-rose-600 text-white font-black overflow-hidden">
                      <div className="absolute -top-3 -left-3 size-10 rounded-full bg-amber-400 opacity-20 rotate-12" />
                      <div className="text-[8px] uppercase tracking-wider text-amber-300">OFERTA</div>
                      <div className="w-8 h-8 rounded bg-white shadow-lg border-2 border-amber-400 flex items-center justify-center" />
                      <div className="bg-amber-400 text-black px-1.5 py-0.5 rounded text-[8px] font-extrabold mt-1 scale-90">
                        50% OFF
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-semibold leading-none">{template.title}</h4>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {template.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
