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
  productImage: string; // Base64 string of the uploaded product photo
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
