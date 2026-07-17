"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Mail, Lock, User, AlertCircle, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { signupAction } from "@/app/actions/auth";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        toast.error("Erro ao autenticar com o Google: " + error.message);
      }
    } catch (err) {
      toast.error("Erro inesperado ao conectar com o Google.");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await signupAction(formData);

      if (response.success) {
        setSuccessMessage(response.message || "Cadastro realizado com sucesso!");
        toast.success(response.message || "Cadastro realizado!");
        // If Supabase returns immediate active session, we redirect to home.
        // Otherwise, they stay to see the email confirmation message.
        if (response.message && response.message.includes("Verifique seu e-mail")) {
          // Stay on page to read instruction
        } else {
          setTimeout(() => {
            router.push("/");
            router.refresh();
          }, 1500);
        }
      } else {
        setError(response.error || "Ocorreu um erro ao criar a conta.");
        toast.error(response.error || "Falha no cadastro.");
      }
    } catch (err: any) {
      setError("Erro inesperado no cadastro.");
      toast.error("Erro inesperado.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-stone-50 dark:bg-stone-950">
      {/* Visual Ambient Banner Panel (hidden on small screens) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-indigo-950 via-slate-900 to-stone-950 items-center justify-center overflow-hidden border-r border-stone-200/10">
        {/* Decorative ambient blobs */}
        <div className="absolute top-1/4 -left-10 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute bottom-1/4 -right-10 w-96 h-96 rounded-full bg-purple-500/10 blur-3xl" />
        
        <div className="relative max-w-lg p-12 text-white space-y-6">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-indigo-500/15 border border-indigo-400/20 backdrop-blur-md shadow-inner">
            <Sparkles className="size-8 text-indigo-400 animate-pulse" />
          </div>
          
          <div className="space-y-3">
            <h1 className="text-4xl font-extrabold tracking-tight leading-none bg-gradient-to-r from-white via-indigo-100 to-stone-300 bg-clip-text text-transparent">
              Faça parte da revolução criativa
            </h1>
            <p className="text-stone-400 text-base leading-relaxed">
              Crie uma conta gratuita em poucos segundos e tenha acesso ilimitado às nossas ferramentas de aprimoramento de fotos e geração de posts para redes sociais.
            </p>
          </div>
          
          <div className="pt-8 border-t border-stone-800/60 flex items-center gap-4 text-xs text-stone-500">
            <span>Next.js 16</span>
            <span>•</span>
            <span>Supabase Auth</span>
            <span>•</span>
            <span>OpenAI API</span>
          </div>
        </div>
      </div>

      {/* Form Panel */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 py-12 md:px-12 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-md space-y-8">
          
          {/* Logo / Brand (Visible on mobile) */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex items-center justify-center size-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md">
              <Sparkles className="size-5" />
            </div>
            <span className="text-base font-extrabold tracking-tight">PostGen IA</span>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-white">
              Crie sua conta grátis
            </h2>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              Comece agora mesmo a gerar anúncios profissionais para suas vendas.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs">
              <AlertCircle className="size-4.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMessage ? (
            <div className="flex flex-col items-center text-center gap-4 p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-450">
              <CheckCircle2 className="size-12 stroke-[1.5]" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold uppercase tracking-wider">Conta Criada!</h3>
                <p className="text-xs text-stone-550 dark:text-stone-400 max-w-xs">
                  {successMessage}
                </p>
              </div>
              <Link
                href="/login"
                className="mt-2 inline-flex items-center gap-2 text-xs font-bold px-4 py-2 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-950 rounded-xl"
              >
                <span>Acessar Login</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                    Nome Completo
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 size-4 text-stone-400" />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      placeholder="Seu nome"
                      className="w-full pl-10 pr-4 py-3 bg-stone-100/50 hover:bg-stone-100 focus:bg-white dark:bg-stone-900/50 dark:hover:bg-stone-900 dark:focus:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20 rounded-xl text-sm transition-all outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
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

                <div className="space-y-1">
                  <label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                    Senha (mínimo 6 caracteres)
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 size-4 text-stone-400" />
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      minLength={6}
                      placeholder="Crie uma senha forte"
                      className="w-full pl-10 pr-4 py-3 bg-stone-100/50 hover:bg-stone-100 focus:bg-white dark:bg-stone-900/50 dark:hover:bg-stone-900 dark:focus:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20 rounded-xl text-sm transition-all outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="confirmPassword" className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                    Confirmar Senha
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 size-4 text-stone-400" />
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      required
                      placeholder="Repita sua senha"
                      className="w-full pl-10 pr-4 py-3 bg-stone-100/50 hover:bg-stone-100 focus:bg-white dark:bg-stone-900/50 dark:hover:bg-stone-900 dark:focus:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20 rounded-xl text-sm transition-all outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || isGoogleLoading}
                  className="w-full flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-850 dark:bg-stone-100 dark:hover:bg-stone-50 text-white dark:text-stone-950 py-3.5 px-4 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer mt-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>Cadastrando...</span>
                    </>
                  ) : (
                    <>
                      <span>Criar Minha Conta</span>
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="relative my-4 flex items-center justify-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-stone-200 dark:border-stone-850"></div>
                </div>
                <span className="relative bg-stone-50 dark:bg-stone-950 px-3 text-xs uppercase text-stone-555 font-semibold">ou</span>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoading || isGoogleLoading}
                className="w-full flex items-center justify-center gap-2 border border-stone-200 hover:border-stone-300 dark:border-stone-800 dark:hover:border-stone-700 bg-white hover:bg-stone-50/50 dark:bg-stone-900/50 dark:hover:bg-stone-900 text-stone-700 dark:text-stone-300 py-3 px-4 rounded-xl text-sm font-bold shadow-sm transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                {isGoogleLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <svg className="size-4.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                  </svg>
                )}
                <span>Cadastrar com o Google</span>
              </button>
            </>
          )}

          <p className="text-center text-sm text-stone-500 dark:text-stone-400">
            Já tem uma conta?{" "}
            <Link
              href="/login"
              className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline transition-all"
            >
              Fazer login
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}
