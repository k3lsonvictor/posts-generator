export interface Template {
  id: string;
  title: string;
  description: string;
  basePrompt: string;
  thumbnailImage?: string;
  category?: string;
  subcategory?: string;
  previewColor: string; // Used for UI display, e.g. "bg-white border" or "bg-slate-900 text-white"
}

export interface ProductInfo {
  name: string;
  price: string;
  description?: string;
}

export interface PostGenerationData {
  productImages: string; // JSON string of array of base64 strings of the uploaded product photos
  productName: string;
  description?: string;
  price: string;
  primaryColor: string;
  secondaryColor: string;
  cta: string;
  templateId: string;
  hasHumanModel: boolean;
  humanModelGender?: "man" | "woman";
  products?: ProductInfo[];
  dimension: "1:1" | "3:4" | "9:16";
}

export interface GeneratedPostResponse {
  imageUrl: string;
  revisedPrompt?: string;
  tokenUsage?: {
    promptCharacters: number;
    estimatedPromptTokens: number;
    imagesCount: number;
    estimatedCostUsd: number;
    elapsedTimeSeconds: number;
  };
}

export interface BatchProductItem {
  id: string;
  productImage: string; // base64 string of product photo
  productName: string;
  price: string;
  description?: string;
}

export interface BatchGenerationData {
  products: BatchProductItem[];
  primaryColor: string;
  secondaryColor: string;
  cta: string;
  templateId: string;
  hasHumanModel: boolean;
  humanModelGender?: "man" | "woman";
  dimension: "1:1" | "3:4" | "9:16";
}

export interface BatchGenerationResultItem {
  id: string;
  productName: string;
  imageUrl?: string;
  revisedPrompt?: string;
  success: boolean;
  error?: string;
}

export interface BatchGenerationResponse {
  success: boolean;
  results: BatchGenerationResultItem[];
  updatedCredits?: number;
  error?: string;
}

