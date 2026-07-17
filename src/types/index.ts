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

export interface PostGenerationData {
  productImages: string[]; // Array of base64 strings of the uploaded product photos
  productName: string;
  description: string;
  price: string;
  primaryColor: string;
  secondaryColor: string;
  cta: string;
  templateId: string;
  hasHumanModel: boolean;
  humanModelGender?: "man" | "woman";
}

export interface GeneratedPostResponse {
  imageUrl: string;
  revisedPrompt?: string;
}
