import type { SupabaseClient } from "@supabase/supabase-js";

export const POST_GENERATOR_PRODUCT_CODE = "post_generator";

export interface GeneratorContext {
  organizationId: string | null;
  accessStatus: string | null;
  accessExpiresAt: string | null;
  isAccessActive: boolean;
  credits: number;
  brand: {
    id: string;
    logoPath: string;
    contactNumber: string;
    instagramHandle: string;
    niche: string;
    businessDescription: string;
    primaryColor: string;
    secondaryColor: string;
  } | null;
}

export async function getGeneratorContext(
  supabase: SupabaseClient,
  userId: string,
): Promise<GeneratorContext> {
  const { data: access, error: accessError } = await supabase
    .from("product_access")
    .select("organization_id, status, expires_at")
    .eq("user_id", userId)
    .eq("product_code", POST_GENERATOR_PRODUCT_CODE)
    .maybeSingle();

  if (accessError) {
    throw new Error(`Não foi possível consultar o acesso ao gerador: ${accessError.message}`);
  }

  if (!access?.organization_id) {
    return {
      organizationId: null,
      accessStatus: access?.status ?? null,
      accessExpiresAt: access?.expires_at ?? null,
      isAccessActive: false,
      credits: 0,
      brand: null,
    };
  }

  const [{ data: brand, error: brandError }, { data: account, error: accountError }] =
    await Promise.all([
      supabase
        .from("brands")
        .select("id, logo_path, contact_number, instagram_handle, niche, primary_color, secondary_color, business_description")
        .eq("organization_id", access.organization_id)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("credit_accounts")
        .select("balance")
        .eq("organization_id", access.organization_id)
        .eq("product_code", POST_GENERATOR_PRODUCT_CODE)
        .maybeSingle(),
    ]);

  if (brandError) {
    throw new Error(`Não foi possível consultar a marca: ${brandError.message}`);
  }

  if (accountError) {
    throw new Error(`Não foi possível consultar os créditos: ${accountError.message}`);
  }

  const hasExpired = Boolean(
    access.expires_at && new Date(access.expires_at).getTime() <= Date.now(),
  );

  return {
    organizationId: access.organization_id,
    accessStatus: access.status,
    accessExpiresAt: access.expires_at,
    isAccessActive: access.status === "active" && !hasExpired,
    credits: account?.balance ?? 0,
    brand: brand
      ? {
          id: brand.id,
          logoPath: brand.logo_path ?? "",
          contactNumber: brand.contact_number ?? "",
          instagramHandle: brand.instagram_handle ?? "",
          niche: brand.niche ?? "",
          businessDescription: brand.business_description ?? "",
          primaryColor: brand.primary_color ?? "",
          secondaryColor: brand.secondary_color ?? "",
        }
      : null,
  };
}
