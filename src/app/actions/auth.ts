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
