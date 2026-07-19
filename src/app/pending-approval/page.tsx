"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, RefreshCw, LogOut, CheckCircle2, ShieldAlert, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

export default function PendingApprovalPage() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const checkApprovalStatus = async () => {
    setIsChecking(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      setUserEmail(user.email || null);

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("is_approved")
        .eq("id", user.id)
        .single();

      if (error) {
        console.error("Erro ao verificar status da conta:", error);
      }

      if (profile && profile.is_approved === true) {
        toast.success("Sua conta foi aprovada! Bem-vindo(a).");
        router.push("/");
        router.refresh();
      } else {
        toast.info("Sua conta ainda está em fase de análise pela nossa equipe.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    checkApprovalStatus();
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      toast.success("Sessão encerrada.");
      router.push("/login");
    } catch (err) {
      toast.error("Erro ao sair da conta.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 dark:bg-stone-950 p-4 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 size-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 translate-y-1/2 size-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-background border border-stone-200 dark:border-stone-800 rounded-3xl p-6 sm:p-8 shadow-xl relative z-10 space-y-6 text-center">
        {/* Animated Badge Icon */}
        <div className="relative mx-auto flex items-center justify-center size-20 rounded-3xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shadow-inner">
          <div className="absolute inset-0 size-full rounded-3xl bg-amber-500/10 animate-ping opacity-30" />
          <Clock className="size-10 animate-pulse" />
        </div>

        {/* Header Text */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-amber-700 dark:text-amber-400 text-xs font-bold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            <span>Cadastro em Análise</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Sua conta está em análise
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Obrigado por se cadastrar no <strong className="text-foreground">PostGen IA</strong>! Sua conta foi criada e no momento está aguardando a liberação de acesso pela nossa equipe.
          </p>
        </div>

        {/* Information Box */}
        <div className="bg-stone-100/80 dark:bg-stone-900/80 border border-stone-200/60 dark:border-stone-800/60 rounded-2xl p-4 text-left space-y-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <ShieldAlert className="size-4 text-amber-500 shrink-0" />
            <span>Por que isso acontece?</span>
          </div>
          <p>
            Realizamos uma verificação de segurança em novos cadastros para garantir a melhor performance da nossa Inteligência Artificial para todos os usuários.
          </p>
          {userEmail && (
            <div className="pt-2 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <span className="text-[11px]">Conta cadastrada:</span>
              <span className="font-mono font-semibold text-foreground truncate max-w-[200px]">
                {userEmail}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-2">
          <button
            onClick={checkApprovalStatus}
            disabled={isChecking}
            className="w-full flex items-center justify-center gap-2 h-11 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md hover:shadow-lg disabled:opacity-50 transition-all cursor-pointer text-sm"
          >
            <RefreshCw className={`size-4 ${isChecking ? "animate-spin" : ""}`} />
            {isChecking ? "Verificando status..." : "Verificar Status de Aprovação"}
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 h-10 px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-900 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 font-semibold transition-all cursor-pointer text-xs"
          >
            <LogOut className="size-3.5" />
            <span>Sair da Conta</span>
          </button>
        </div>
      </div>
    </div>
  );
}
