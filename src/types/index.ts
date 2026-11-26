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
  price?: string;
  description?: string;
}

export interface PostGenerationData {
  generationMode?: "single" | "batch";
  isWishPost?: boolean;
  productImages: string; // JSON string of array of base64 strings of the uploaded product photos
  productName: string;
  description?: string;
  price?: string;
  primaryColor: string;
  secondaryColor: string;
  cta?: string;
  templateId: string;
  campaignTitle?: string;
  campaignIdea?: string;
  campaignBrief?: CampaignBrief;
  hasHumanModel: boolean;
  humanModelGender?: "man" | "woman" | "kids" | "child" | string;
  modelStyle?: "ugc" | "studio";
  postType?: "produto" | "combo" | "promocao" | "encarte" | string;
  products?: ProductInfo[];
  dimension: "1:1" | "3:4" | "9:16";
}

export interface BatchPostResult {
  id: string;
  productName: string;
  price?: string;
  imageUrl: string;
  revisedPrompt?: string;
}

export interface GeneratedPostResponse {
  imageUrl: string;
  imageUrlBack?: string;
  revisedPrompt?: string;
  revisedPromptBack?: string;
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
  cta?: string;
  templateId: string;
  campaignTitle?: string;
  hasHumanModel: boolean;
  humanModelGender?: "man" | "woman" | "kids" | "child" | string;
  dimension: "1:1" | "3:4" | "9:16";
}
export type CampaignBrief = {
  type: string;
  objective: string;
  tone: string;
  headline: string;
  secondary: string;
  cta: string;
  pricePriority: "primary" | "support" | "omit";
};
