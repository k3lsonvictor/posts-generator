"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Lock, AlertCircle, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { updatePasswordAction } from "@/app/actions/auth";
import { createClient } from "@/lib/supabase/client";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    
    // 1. Detect errors directly from the URL hash fragment first
    if (typeof window !== "undefined" && window.location.hash) {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const errorDesc = hashParams.get("error_description");
      if (errorDesc) {
        setRecoveryError(errorDesc);
        return;
      }
    }

    // 2. Check session on mount. Give Supabase client 500ms to parse the hash parameters from URL
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        // Wait another 500ms fallback for edge cases
        setTimeout(async () => {
          const { data: { session: retrySession } } = await supabase.auth.getSession();
          
          // Re-check hash errors just in case they were appended late
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          const errorDesc = hashParams.get("error_description");
          if (errorDesc) {
            setRecoveryError(errorDesc);
            return;
          }

          if (!retrySession) {
            setRecoveryError("session_not_found");
          }
        }, 500);
      }
    };
    
    checkSession();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    try {
      const response = await updatePasswordAction(formData);

      if (response.success) {
        setIsSuccess(true);
        toast.success("Sua senha foi redefinida com sucesso!");
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      } else {
        setError(response.error || "Erro ao atualizar senha.");
        toast.error(response.error || "Erro inesperado.");
      }
    } catch (err: any) {
      setError("Ocorreu um erro ao atualizar a senha.");
      toast.error("Erro inesperado.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-stone-50 dark:bg-stone-950 items-center justify-center p-4">
      {/* Decorative ambient blobs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-purple-500/5 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800/80 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="flex items-center justify-center size-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md">
              <Sparkles className="size-6" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-white">
              Nova Senha
            </h1>
            <p className="text-sm text-stone-500 dark:text-stone-400 max-w-xs">
              Escolha uma senha forte de pelo menos 6 caracteres para garantir a segurança da sua conta.
            </p>
          </div>

          {recoveryError ? (
            <div className="space-y-5">
              <div className="flex flex-col items-center text-center p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-amber-900 dark:text-amber-300">
                <AlertCircle className="size-8 text-amber-500 mb-2.5" />
                <h3 className="text-sm font-bold">O link de redefinição falhou</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-2 leading-relaxed">
                  Isso geralmente acontece por uma destas causas de segurança:
                </p>
                <ul className="text-left text-[11px] text-stone-500 dark:text-stone-400 mt-3.5 space-y-2 list-disc list-inside">
                  <li>O link de e-mail já foi clicado/utilizado anteriormente.</li>
                  <li>O link expirou (links de segurança são de uso único).</li>
                  <li>Esta conta utiliza o **Login com o Google** (que não possui uma senha local para recuperar).</li>
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-3.5 pt-2">
                <button
                  onClick={() => router.push("/forgot-password")}
                  className="w-full flex items-center justify-center p-3 rounded-xl border border-stone-200 dark:border-stone-850 hover:bg-stone-50 dark:hover:bg-stone-800 text-xs font-bold transition-all cursor-pointer text-stone-800 dark:text-stone-200"
                >
                  Solicitar novo link
                </button>
                <button
                  onClick={() => router.push("/login")}
                  className="w-full flex items-center justify-center p-3 rounded-xl bg-stone-900 hover:bg-stone-850 dark:bg-stone-100 dark:hover:bg-stone-50 text-white dark:text-stone-950 text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  Ir para o Login
                </button>
              </div>
            </div>
          ) : (
            <>
              {error && (
                <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs">
                  <AlertCircle className="size-4.5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {isSuccess ? (
                <div className="space-y-4 text-center">
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs text-left">
                    <CheckCircle2 className="size-4.5 shrink-0 mt-0.5" />
                    <span className="font-medium">Senha atualizada com sucesso! Você será redirecionado para a página de login...</span>
                  </div>
                  
                  <button
                    onClick={() => router.push("/login")}
                    className="w-full flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-850 dark:bg-stone-100 dark:hover:bg-stone-50 text-white dark:text-stone-950 py-3 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
                  >
                    Ir para o Login
                    <ArrowRight className="size-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-1.5">
                    <label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                      Nova Senha
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 size-4 text-stone-400" />
                      <input
                        id="password"
                        name="password"
                        type="password"
                        required
                        minLength={6}
                        placeholder="Nova senha secreta"
                        className="w-full pl-10 pr-4 py-3 bg-stone-100/50 hover:bg-stone-100 focus:bg-white dark:bg-stone-900/50 dark:hover:bg-stone-900 dark:focus:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20 rounded-xl text-sm transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="confirmPassword" className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                      Confirmar Nova Senha
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 size-4 text-stone-400" />
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        required
                        minLength={6}
                        placeholder="Repita a nova senha"
                        className="w-full pl-10 pr-4 py-3 bg-stone-100/50 hover:bg-stone-100 focus:bg-white dark:bg-stone-900/50 dark:hover:bg-stone-900 dark:focus:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20 rounded-xl text-sm transition-all outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-850 dark:bg-stone-100 dark:hover:bg-stone-50 text-white dark:text-stone-950 py-3.5 px-4 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        <span>Salvando...</span>
                      </>
                    ) : (
                      <>
                        <span>Atualizar Senha</span>
                        <ArrowRight className="size-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}
