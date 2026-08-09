"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { resend } from "@/lib/resend";
import { getGeneratorContext } from "@/lib/supabase/generator-context";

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
    const hasServiceRoleKey = !!process.env.SUPABASE_SERVICE_ROLE_KEY;
    const hasResendApiKey = !!process.env.RESEND_API_KEY;

    if (hasServiceRoleKey && hasResendApiKey && resend) {
      const adminClient = createAdminClient();
      
      // 1. Create the user using admin client (created as unconfirmed)
      const { data: userData, error: createError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: false, // Must confirm by clicking the link
        user_metadata: {
          full_name: name || "",
        }
      });

      if (createError) {
        return { success: false, error: createError.message };
      }

      // 2. Generate the verification link
      const { data: linkData, error: linkError } = await adminClient.auth.admin.generateLink({
        type: "signup",
        email,
        password,
        options: {
          redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback`,
        }
      });

      if (linkError || !linkData?.properties?.action_link) {
        return { success: false, error: linkError?.message || "Falha ao gerar link de confirmação." };
      }

      const actionLink = linkData.properties.action_link;

      // 3. Send email using Resend
      const { error: sendError } = await resend.emails.send({
        from: "Promto IA <onboarding@promto.app.br>",
        to: email,
        subject: "Confirme seu cadastro no Promto IA",
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #4f46e5; text-align: center;">Bem-vindo ao Promto IA!</h2>
            <p>Olá, <strong>${name || email}</strong>!</p>
            <p>Sua conta foi criada com sucesso. Clique no botão abaixo para confirmar seu e-mail e ativar sua conta:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${actionLink}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Confirmar E-mail</a>
            </div>
            <p style="font-size: 12px; color: #64748b;">Se o botão não funcionar, copie e cole o seguinte link no seu navegador:</p>
            <p style="font-size: 12px; color: #4f46e5; word-break: break-all;">${actionLink}</p>
          </div>
        `,
      });

      if (sendError) {
        console.error("Erro ao enviar e-mail com Resend:", sendError);
        return { success: false, error: "Falha ao enviar e-mail de confirmação." };
      }

      return {
        success: true,
        message: "Conta criada! Verifique seu e-mail para confirmar o cadastro.",
      };
    } else {
      // Fallback to standard Supabase automatic signup flow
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

      const hasSession = data?.session !== null && data?.session !== undefined;
      if (hasSession) {
        return { success: true, message: "Conta criada com sucesso!" };
      } else {
        return {
          success: true,
          message: "Conta criada! Verifique seu e-mail para confirmar o cadastro.",
        };
      }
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

    const generatorContext = await getGeneratorContext(supabase, user.id);

    if (generatorContext.brand) {
      const currentLogo = generatorContext.brand.logoPath;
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

        const { error: brandError } = await supabase
          .from("brands")
          .update({ logo_path: nextLogoUrl, updated_at: new Date().toISOString() })
          .eq("id", generatorContext.brand.id);

        if (brandError) throw brandError;
      }
    }

    return { success: true };
  } catch (error: any) {
    console.error("[deleteUserLogoAction] Erro:", error);
    return { success: false, error: error.message || "Erro ao excluir o logotipo." };
  }
}

export async function forgotPasswordAction(formData: FormData): Promise<AuthResponse> {
  const email = formData.get("email") as string;

  if (!email) {
    return { success: false, error: "O e-mail é obrigatório." };
  }

  try {
    const supabase = await createClient();
    const hasServiceRoleKey = !!process.env.SUPABASE_SERVICE_ROLE_KEY;
    const hasResendApiKey = !!process.env.RESEND_API_KEY;

    console.log("[forgotPasswordAction] Keys status:", {
      hasServiceRoleKey,
      hasResendApiKey,
      resendInitialized: !!resend,
      resendKeyPrefix: process.env.RESEND_API_KEY ? process.env.RESEND_API_KEY.substring(0, 5) + "..." : "none"
    });

    if (hasServiceRoleKey && hasResendApiKey && resend) {
      const adminClient = createAdminClient();

      // 1. Generate the recovery link
      const { data: linkData, error: linkError } = await adminClient.auth.admin.generateLink({
        type: "recovery",
        email,
        options: {
          redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/update-password`,
        }
      });

      if (linkError || !linkData?.properties?.action_link) {
        if (linkError?.message?.includes("User not found")) {
          return { success: true, message: "Se este e-mail estiver cadastrado, um link de recuperação foi enviado." };
        }
        return { success: false, error: linkError?.message || "Falha ao gerar link de recuperação." };
      }

      const actionLink = linkData.properties.action_link;

      // 2. Send email using Resend
      const { error: sendError } = await resend.emails.send({
        from: "Promto IA <onboarding@promto.app.br>",
        to: email,
        subject: "Recupere sua senha - Promto IA",
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #4f46e5; text-align: center;">Recuperação de Senha</h2>
            <p>Recebemos uma solicitação para redefinir a senha da sua conta no Promto IA.</p>
            <p>Clique no botão abaixo para escolher uma nova senha:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${actionLink}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Redefinir Senha</a>
            </div>
            <p style="font-size: 12px; color: #64748b;">Se você não solicitou essa alteração, pode ignorar este e-mail com segurança.</p>
            <p style="font-size: 12px; color: #4f46e5; word-break: break-all;">${actionLink}</p>
          </div>
        `,
      });

      if (sendError) {
        console.error("Erro ao enviar e-mail com Resend:", sendError);
        return { success: false, error: "Falha ao enviar e-mail de recuperação." };
      }

      return {
        success: true,
        message: "E-mail de recuperação enviado com sucesso! Verifique sua caixa de entrada.",
      };
    } else {
      // Fallback to standard Supabase email reset flow
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/update-password`,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      return {
        success: true,
        message: "E-mail de recuperação enviado com sucesso! Verifique sua caixa de entrada.",
      };
    }
  } catch (error: any) {
    return { success: false, error: error.message || "Erro ao solicitar recuperação de senha." };
  }
}

export async function updatePasswordAction(formData: FormData): Promise<AuthResponse> {
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!password || !confirmPassword) {
    return { success: false, error: "Ambos os campos de senha são obrigatórios." };
  }

  if (password !== confirmPassword) {
    return { success: false, error: "As senhas não coincidem." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, message: "Senha atualizada com sucesso!" };
  } catch (error: any) {
    return { success: false, error: error.message || "Erro ao atualizar a senha." };
  }
}
