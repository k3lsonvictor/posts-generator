"use server";

import { createClient } from "@/lib/supabase/server";
import { resend } from "@/lib/resend";
import { getGeneratorContext } from "@/lib/supabase/generator-context";

export interface ApprovalNotificationResponse {
  success: boolean;
  error?: string;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function envValue(value: string | undefined) {
  const normalized = value?.trim();
  if (!normalized) return undefined;

  const hasWrappingQuotes =
    (normalized.startsWith('"') && normalized.endsWith('"')) ||
    (normalized.startsWith("'") && normalized.endsWith("'"));

  return hasWrappingQuotes ? normalized.slice(1, -1).trim() : normalized;
}

export async function notifyPendingApprovalAction(): Promise<ApprovalNotificationResponse> {
  const notificationEmail = envValue(process.env.ADMIN_NOTIFICATION_EMAIL);

  if (!resend || !notificationEmail) {
    console.error(
      "[notifyPendingApprovalAction] Configure RESEND_API_KEY e ADMIN_NOTIFICATION_EMAIL.",
    );
    return { success: false, error: "Notificação administrativa não configurada." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Usuário não autenticado." };
  }

  let generatorContext;
  try {
    generatorContext = await getGeneratorContext(supabase, user.id);
  } catch (error) {
    console.error("[notifyPendingApprovalAction] Contexto não encontrado:", error);
    return { success: false, error: "Perfil pendente não encontrado." };
  }

  if (!generatorContext.brand) {
    return { success: false, error: "Marca pendente não encontrada." };
  }

  if (generatorContext.isAccessActive) {
    return { success: true };
  }

  const applicantEmail = user.email || "Não informado";
  const applicantName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "Não informado";
  const approvalUrl = envValue(process.env.ADMIN_APPROVAL_URL);
  const approvalButton = approvalUrl
    ? `<div style="margin: 28px 0; text-align: center;">
        <a href="${escapeHtml(approvalUrl)}" style="display: inline-block; padding: 12px 20px; border-radius: 8px; background: #4f46e5; color: #ffffff; text-decoration: none; font-weight: 700;">Abrir painel de aprovação</a>
      </div>`
    : "";

  const { error: sendError } = await resend.emails.send({
    from: envValue(process.env.RESEND_FROM_EMAIL) || "Promto IA <onboarding@promto.app.br>",
    to: notificationEmail,
    subject: `Novo cadastro aguardando aprovação: ${applicantEmail}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; color: #1e293b;">
        <h2 style="margin-top: 0; color: #4f46e5;">Novo usuário aguardando aprovação</h2>
        <p>Um usuário concluiu o cadastro no Promto IA e está bloqueado até a liberação.</p>
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 8px 0; font-weight: 700;">Nome</td><td>${escapeHtml(applicantName)}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: 700;">E-mail</td><td>${escapeHtml(applicantEmail)}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: 700;">Telefone</td><td>${escapeHtml(generatorContext.brand.contactNumber || "Não informado")}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: 700;">Instagram</td><td>${escapeHtml(generatorContext.brand.instagramHandle || "Não informado")}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: 700;">Nicho</td><td>${escapeHtml(generatorContext.brand.niche || "Não informado")}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: 700;">ID do usuário</td><td style="font-family: monospace;">${escapeHtml(user.id)}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: 700;">ID da organização</td><td style="font-family: monospace;">${escapeHtml(generatorContext.organizationId || "Não informado")}</td></tr>
        </table>
        ${approvalButton}
        <p style="margin-bottom: 0; font-size: 13px; color: #64748b;">Para liberar manualmente, altere o <code>status</code> de <code>product_access</code> para <code>active</code>, usando o produto <code>post_generator</code>.</p>
      </div>
    `,
  });

  if (sendError) {
    console.error("[notifyPendingApprovalAction] Erro ao enviar e-mail:", sendError);
    return { success: false, error: "Não foi possível enviar a notificação." };
  }

  return { success: true };
}
