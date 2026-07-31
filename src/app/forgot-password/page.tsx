"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Mail, AlertCircle, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { forgotPasswordAction } from "@/app/actions/auth";

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setMessage(null);

    const formData = new FormData(e.currentTarget);

    try {
      const response = await forgotPasswordAction(formData);

      if (response.success) {
        setIsSuccess(true);
        setMessage(response.message || "E-mail de recuperação enviado com sucesso!");
        toast.success("E-mail de recuperação enviado!");
      } else {
        setError(response.error || "Erro ao solicitar recuperação.");
        toast.error(response.error || "Erro inesperado.");
      }
    } catch (err: any) {
      setError("Ocorreu um erro ao tentar processar a solicitação.");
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
              Recuperar Senha
            </h1>
            <p className="text-sm text-stone-500 dark:text-stone-400 max-w-xs">
              Digite seu e-mail cadastrado e enviaremos as instruções para você redefinir sua senha.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs">
              <AlertCircle className="size-4.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {isSuccess && message ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs">
                <CheckCircle2 className="size-4.5 shrink-0 mt-0.5" />
                <span className="font-medium">{message}</span>
              </div>
              
              <Link
                href="/login"
                className="w-full flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-850 dark:bg-stone-100 dark:hover:bg-stone-50 text-white dark:text-stone-950 py-3 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all"
              >
                <ArrowLeft className="size-4" />
                Voltar para o Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 size-4 text-stone-400" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    placeholder="seu@email.com"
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
                    <span>Enviando...</span>
                  </>
                ) : (
                  <span>Enviar E-mail de Recuperação</span>
                )}
              </button>

              <div className="text-center pt-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 text-xs font-bold text-stone-550 dark:text-stone-400 hover:text-indigo-650 dark:hover:text-indigo-400 hover:underline transition-all"
                >
                  <ArrowLeft className="size-3.5" />
                  Voltar para o Login
                </Link>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
