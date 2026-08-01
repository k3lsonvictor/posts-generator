"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Mail, Lock, AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { loginAction } from "@/app/actions/auth";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const hash = window.location.hash;
      if (hash.includes("type=recovery") || hash.includes("access_token=")) {
        console.log("[LoginPage] Recovery token detected in hash. Redirecting to /update-password");
        router.push(`/update-password${hash}`);
      }
    }
  }, [router]);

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

    const formData = new FormData(e.currentTarget);

    try {
      const response = await loginAction(formData);

      if (response.success) {
        toast.success("Login realizado com sucesso!");
        router.push("/");
        router.refresh();
      } else {
        setError(response.error || "Credenciais inválidas.");
        toast.error(response.error || "Falha ao realizar login.");
      }
    } catch (err: any) {
      setError("Ocorreu um erro ao tentar realizar o login.");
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
              Crie criativos em segundos
            </h1>
            <p className="text-stone-400 text-base leading-relaxed">
              O Promto IA combina inteligência artificial avançada e templates otimizados para converter a audiência do seu Instagram em clientes ativos.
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
            <span className="text-base font-extrabold tracking-tight">Promto IA</span>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold tracking-tight text-stone-900 dark:text-white">
              Bem-vindo de volta!
            </h2>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              Acesse sua conta para continuar criando seus posts com IA.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs">
              <AlertCircle className="size-4.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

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

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                  Senha
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline transition-all"
                >
                  Esqueci minha senha
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 size-4 text-stone-400" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder="Sua senha secreta"
                  className="w-full pl-10 pr-4 py-3 bg-stone-100/50 hover:bg-stone-100 focus:bg-white dark:bg-stone-900/50 dark:hover:bg-stone-900 dark:focus:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20 rounded-xl text-sm transition-all outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || isGoogleLoading}
              className="w-full flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-850 dark:bg-stone-100 dark:hover:bg-stone-50 text-white dark:text-stone-950 py-3.5 px-4 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Entrando...</span>
                </>
              ) : (
                <>
                  <span>Entrar na Conta</span>
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </form>

          <div className="relative my-4 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-stone-200 dark:border-stone-850"></div>
            </div>
            <span className="relative bg-stone-50 dark:bg-stone-950 px-3 text-xs uppercase text-stone-550 font-semibold">ou</span>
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
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
              </svg>
            )}
            <span>Entrar com o Google</span>
          </button>

          <p className="text-center text-sm text-stone-500 dark:text-stone-400">
            Não tem uma conta?{" "}
            <Link
              href="/register"
              className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline transition-all"
            >
              Cadastre-se grátis
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}
