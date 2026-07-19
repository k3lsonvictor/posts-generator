"use server";

import { createClient } from "@/lib/supabase/server";

export interface AuthResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export async function loginAction(formData: FormData): Promise<AuthResponse> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { success: false, error: "E-mail e senha são obrigatórios." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Erro interno ao fazer login." };
  }
}

export async function signupAction(formData: FormData): Promise<AuthResponse> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const name = formData.get("name") as string;

  if (!email || !password) {
    return { success: false, error: "E-mail e senha são obrigatórios." };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name || "",
        },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback`,
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    // Supabase can return an active session immediately if email confirmation is disabled,
    // or return a user without session if email confirmation is enabled.
    const hasSession = data?.session !== null && data?.session !== undefined;
    if (hasSession) {
      return { success: true, message: "Conta criada com sucesso!" };
    } else {
      return {
        success: true,
        message: "Conta criada! Verifique seu e-mail para confirmar o cadastro.",
      };
    }
  } catch (error: any) {
    return { success: false, error: error.message || "Erro interno ao cadastrar." };
  }
}

export async function logoutAction(): Promise<AuthResponse> {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Erro interno ao sair." };
  }
}

export async function deleteUserLogoAction(logoUrl: string): Promise<AuthResponse> {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Usuário não autenticado." };
    }

    const decodedUrl = decodeURIComponent(logoUrl);
    const searchPattern = `private/${user.id}/`;
    let filePath: string | null = null;
    const idx = decodedUrl.indexOf(searchPattern);

    if (idx !== -1) {
      filePath = decodedUrl.substring(idx).split("?")[0];
    } else {
      const match = logoUrl.match(/logo-\d+\.[a-zA-Z0-9]+/);
      if (match) {
        filePath = `private/${user.id}/${match[0]}`;
      }
    }

    if (filePath) {
      const { data, error: storageErr } = await supabase.storage
        .from("logos")
        .remove([filePath]);

      if (storageErr) {
        console.error("[deleteUserLogoAction] Erro no storage.remove:", storageErr);
      } else {
        console.log("[deleteUserLogoAction] Arquivo removido do storage:", data, filePath);
      }
    }

    // Check profile logo_url in DB 'profiles'
    const { data: profile } = await supabase
      .from("profiles")
      .select("logo_url")
      .eq("id", user.id)
      .single();

    if (profile) {
      const currentLogo = profile.logo_url || "";
      const isMatch = currentLogo === logoUrl || (filePath && currentLogo.includes(filePath));

      if (isMatch) {
        // Find remaining files in storage
        const { data: remainingFiles } = await supabase.storage
          .from("logos")
          .list(`private/${user.id}`, {
            limit: 50,
            sortBy: { column: "created_at", order: "desc" },
          });

        let nextLogoUrl = "";
        if (remainingFiles && remainingFiles.length > 0) {
          const firstValid = remainingFiles.find((f) => f.name && !f.name.startsWith("."));
          if (firstValid) {
            const { data: { publicUrl } } = supabase.storage
              .from("logos")
              .getPublicUrl(`private/${user.id}/${firstValid.name}`);
            nextLogoUrl = publicUrl;
          }
        }

        await supabase
          .from("profiles")
          .update({ logo_url: nextLogoUrl })
          .eq("id", user.id);
      }
    }

    return { success: true };
  } catch (error: any) {
    console.error("[deleteUserLogoAction] Erro:", error);
    return { success: false, error: error.message || "Erro ao excluir o logotipo." };
  }
}
