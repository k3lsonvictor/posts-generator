"use client";

import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (color: string) => void;
  id: string;
}

const PRESET_COLORS = [
  "#000000", // Black
  "#ffffff", // White
  "#1e293b", // Slate 800
  "#3b82f6", // Blue 500
  "#ef4444", // Red 500
  "#10b981", // Emerald 500
  "#f59e0b", // Amber 500
  "#8b5cf6", // Violet 500
  "#ec4899", // Pink 500
];

export function ColorPicker({ label, value, onChange, id }: ColorPickerProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        <span className="text-xs text-muted-foreground font-mono uppercase bg-muted px-1.5 py-0.5 rounded">
          {value}
        </span>
      </div>
      
      <div className="flex items-center gap-2">
        {/* Custom Color Input Wrapper */}
        <div className="relative size-9 shrink-0 rounded-lg overflow-hidden border shadow-sm cursor-pointer hover:opacity-90">
          <input
            type="color"
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-[-4px] size-[calc(100%+8px)] cursor-pointer border-none p-0 outline-none"
          />
        </div>

        {/* Text Input for HEX */}
        <Input
          type="text"
          value={value}
          onChange={(e) => {
            const val = e.target.value;
            // Basic validation for HEX format
            if (val.startsWith("#") && val.length <= 7) {
              onChange(val);
            } else if (!val.startsWith("#") && val.length <= 6) {
              onChange(`#${val}`);
            }
          }}
          className="h-9 text-xs font-mono uppercase"
          placeholder="#000000"
        />
      </div>

      {/* Preset Swatches */}
      <div className="flex flex-wrap gap-1 mt-1">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => onChange(color)}
            className={`size-6 rounded-md border transition-all ${
              value.toLowerCase() === color.toLowerCase()
                ? "border-primary scale-110 ring-1 ring-primary/30"
                : "border-muted-foreground/10 hover:scale-105"
            }`}
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>
    </div>
  );
}
