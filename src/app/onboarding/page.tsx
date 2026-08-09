"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Upload, Phone, Mail, Loader2, ArrowRight, Camera, Palette, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { extractColorsFromImage } from "@/lib/colorExtractor";
import { notifyPendingApprovalAction } from "@/app/actions/onboarding";

export default function OnboardingPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [instagram, setInstagram] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#4f46e5");
  const [secondaryColor, setSecondaryColor] = useState("#f59e0b");
  const [isExtractingColors, setIsExtractingColors] = useState(false);
  const [niche, setNiche] = useState("moda");

  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        router.push("/login");
      } else {
        setUser(user);
        setEmail(user.email || "");

        // Checa se o usuário já concluiu o onboarding
        const { data: profile } = await supabase
          .from("profiles")
          .select("instagram_profile, is_approved")
          .eq("id", user.id)
          .single();

        if (profile && profile.instagram_profile) {
          if (profile.is_approved === true) {
            router.push("/");
          } else {
            router.push("/pending-approval");
          }
        }
      }
    });
  }, [supabase, router]);

  const runColorExtraction = async (imageSrc: string) => {
    setIsExtractingColors(true);
    try {
      const extracted = await extractColorsFromImage(imageSrc);
      setPrimaryColor(extracted.primary);
      setSecondaryColor(extracted.secondary);
      toast.success("Cores principais identificadas a partir da sua logo!");
    } catch (err) {
      console.error("Erro ao extrair cores da logo:", err);
    } finally {
      setIsExtractingColors(false);
    }
  };

  useEffect(() => {
    return () => {
      if (logoPreview && logoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(logoPreview);
      }
    };
  }, [logoPreview]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("A imagem do logotipo deve ter no máximo 2MB.");
        return;
      }
      if (logoPreview && logoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(logoPreview);
      }
      setLogoFile(file);
      const objectUrl = URL.createObjectURL(file);
      setLogoPreview(objectUrl);
      runColorExtraction(objectUrl);
    }
  };

  const handleExtractColorsAI = () => {
    if (!logoPreview) {
      toast.error("Por favor, selecione uma logo primeiro.");
      return;
    }
    runColorExtraction(logoPreview);
  };

  const formatPhoneNumber = (value: string) => {
    // Basic phone formatter for (XX) XXXXX-XXXX
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 6) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhone(formatPhoneNumber(e.target.value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!logoFile) {
      toast.error("O logotipo da marca é obrigatório.");
      return;
    }
    if (!instagram.trim()) {
      toast.error("O perfil do Instagram é obrigatório.");
      return;
    }
    if (!phone.trim() || phone.length < 14) {
      toast.error("Por favor, insira um número de contato válido.");
      return;
    }

    setIsLoading(true);

    try {
      let logoUrl = "";

      // 1. Upload Logo to Supabase Storage bucket 'logos'
      const fileExt = logoFile.name.split(".").pop();
      const fileName = `${user.id}/logo-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("logos")
        .upload(`private/${fileName}`, logoFile, {
          upsert: true,
          cacheControl: "3600",
        });

      if (uploadError) {
        if (uploadError.message.includes("row-level security")) {
          throw new Error("Erro de permissão no Supabase Storage (RLS). Execute o script SQL em supabase_schema.sql no painel do Supabase para liberar o upload no bucket 'logos'.");
        }
        if (uploadError.message.includes("bucket not found")) {
          throw new Error("O bucket 'logos' não foi criado no Supabase. Execute o script supabase_schema.sql no painel do Supabase.");
        }
        throw uploadError;
      }

      // 2. Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from("logos")
        .getPublicUrl(`private/${fileName}`);

      logoUrl = publicUrl;

      // 3. Save profile to DB 'profiles'
      const cleanInstagram = instagram.startsWith("@") ? instagram : `@${instagram}`;

      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          logo_url: logoUrl,
          contact_number: phone,
          instagram_profile: cleanInstagram,
          email: email.trim() || null,
          primary_color: primaryColor,
          secondary_color: secondaryColor,
          niche: niche,
          credits: 30, // Default credit balance for new users
          plan_active: true, // Default plan status to active
          is_approved: false, // Default: Pending admin approval
          updated_at: new Date().toISOString(),
        });

      if (profileError) {
        throw profileError;
      }

      const notification = await notifyPendingApprovalAction();
      if (!notification.success) {
        console.error("Falha ao notificar o administrador:", notification.error);
      }

      toast.success("Perfil enviado com sucesso! Sua conta está em análise.");
      router.push("/pending-approval");
      router.refresh();
    } catch (err: unknown) {
      console.error(err);
      toast.error(
        err instanceof Error
          ? err.message
          : "Erro ao salvar as configurações. Verifique o console.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 dark:bg-stone-950">
        <Loader2 className="size-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-stone-50 dark:bg-stone-950 items-center justify-center p-4 sm:p-6 md:p-8">
      {/* Background gradients */}
      <div className="fixed top-1/4 left-1/4 w-96 h-96 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-purple-500/5 blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-2xl bg-background border rounded-2xl p-6 sm:p-8 md:p-10 shadow-xl space-y-8 overflow-hidden">

        {/* Progress Bar Header */}
        <div className="flex items-center justify-between pb-6 border-b">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center size-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
              <Sparkles className="size-4.5" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight">Promto IA</h1>
              <p className="text-[10px] text-muted-foreground leading-none">Configuração Inicial</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-500/10 dark:bg-indigo-500/20 px-3 py-1 rounded-full">
            <span>Passo Único</span>
          </div>
        </div>

        {/* Intro */}
        <div className="space-y-2 text-center sm:text-left">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Personalize seu perfil
          </h2>
          <p className="text-sm text-muted-foreground">
            Insira os dados da sua marca. Essas informações serão usadas automaticamente para personalizar as redes sociais e os layouts dos seus posts gerados.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Logo Uploader */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
              Logo da Marca
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-xl border border-dashed border-stone-300 dark:border-stone-800 bg-stone-100/30 dark:bg-stone-900/10 hover:bg-stone-100/50 dark:hover:bg-stone-900/25 transition-all">

              {/* Logo Preview Circle */}
              <div className="relative group size-24 rounded-full bg-stone-200 dark:bg-stone-900 border overflow-hidden flex items-center justify-center shrink-0 shadow-inner">
                {logoPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logoPreview} alt="Logo preview" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="size-8 text-stone-400 dark:text-stone-600" />
                )}
                <label htmlFor="logo-upload" className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-semibold cursor-pointer transition-opacity">
                  Alterar
                </label>
              </div>

              {/* Upload Input & Info */}
              <div className="space-y-1.5 text-center sm:text-left flex-1">
                <input
                  id="logo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                />
                <label
                  htmlFor="logo-upload"
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 bg-background hover:bg-stone-100 dark:hover:bg-stone-900 border rounded-lg cursor-pointer transition-colors shadow-sm"
                >
                  <Upload className="size-3.5" />
                  <span>Escolher Imagem</span>
                </label>
                <p className="text-xs text-muted-foreground">
                  Suporta PNG, JPG ou WEBP. Recomendado proporção quadrada, máximo 2MB.
                </p>
              </div>
            </div>
          </div>

          {/* Cores da Identidade Visual */}
          <div className="space-y-3 p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-100/30 dark:bg-stone-900/10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Palette className="size-4 text-indigo-500" />
                <label className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                  Cores da Identidade Visual
                </label>
              </div>

              <button
                type="button"
                onClick={handleExtractColorsAI}
                disabled={isExtractingColors || !logoPreview}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 cursor-pointer transition-colors bg-indigo-50 dark:bg-indigo-950/40 px-3 py-1.5 rounded-lg border border-indigo-200/60 dark:border-indigo-800/60 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed self-start sm:self-auto"
                title={logoPreview ? "Extrair cores automaticamente da logo enviada" : "Envie uma logo para usar esta opção"}
              >
                {isExtractingColors ? (
                  <Loader2 className="size-3.5 animate-spin text-indigo-600 dark:text-indigo-400" />
                ) : (
                  <Sparkles className="size-3.5 text-indigo-500" />
                )}
                <span>Escolher cores da logo por IA</span>
              </button>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Selecione as 2 cores principais da sua marca. Se não souber, envie a sua logo e clique no botão acima para a IA identificar as cores automaticamente!
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {/* Cor Principal */}
              <div className="space-y-1.5">
                <label htmlFor="primaryColor" className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Cor Principal
                </label>
                <div className="flex items-center gap-2.5 p-2 bg-background border border-stone-200 dark:border-stone-800 rounded-xl shadow-sm">
                  <input
                    type="color"
                    id="primaryColorPicker"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="size-8 rounded-lg border-0 cursor-pointer bg-transparent p-0 shrink-0"
                  />
                  <input
                    type="text"
                    id="primaryColor"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="flex-1 bg-transparent border-0 text-sm font-mono uppercase font-bold focus:outline-none"
                    placeholder="#4F46E5"
                  />
                </div>
              </div>

              {/* Cor Secundária */}
              <div className="space-y-1.5">
                <label htmlFor="secondaryColor" className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Cor Secundária
                </label>
                <div className="flex items-center gap-2.5 p-2 bg-background border border-stone-200 dark:border-stone-800 rounded-xl shadow-sm">
                  <input
                    type="color"
                    id="secondaryColorPicker"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="size-8 rounded-lg border-0 cursor-pointer bg-transparent p-0 shrink-0"
                  />
                  <input
                    type="text"
                    id="secondaryColor"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="flex-1 bg-transparent border-0 text-sm font-mono uppercase font-bold focus:outline-none"
                    placeholder="#F59E0B"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {/* Instagram Profile */}
            <div className="space-y-1.5">
              <label htmlFor="instagram" className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                Perfil do Instagram
              </label>
              <div className="relative">
                <svg className="absolute left-3.5 top-3.5 size-4 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
                <input
                  id="instagram"
                  type="text"
                  required
                  placeholder="@suamarca"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-stone-100/50 hover:bg-stone-100 focus:bg-white dark:bg-stone-900/50 dark:hover:bg-stone-900 dark:focus:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20 rounded-xl text-sm transition-all outline-none"
                />
              </div>
            </div>

            {/* Contact Phone */}
            <div className="space-y-1.5">
              <label htmlFor="phone" className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                WhatsApp / Telefone
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-3.5 size-4 text-stone-400" />
                <input
                  id="phone"
                  type="tel"
                  required
                  placeholder="(11) 99999-9999"
                  value={phone}
                  onChange={handlePhoneChange}
                  className="w-full pl-10 pr-4 py-3 bg-stone-100/50 hover:bg-stone-100 focus:bg-white dark:bg-stone-900/50 dark:hover:bg-stone-900 dark:focus:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20 rounded-xl text-sm transition-all outline-none"
                />
              </div>
            </div>

          </div>

          {/* Nicho / Segmento de Atuação */}
          <div className="space-y-1.5">
            <label htmlFor="niche" className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
              Nicho / Segmento de Atuação
            </label>
            <div className="relative">
              <select
                id="niche"
                required
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="w-full px-4 py-3 bg-stone-100/50 hover:bg-stone-100 focus:bg-white dark:bg-stone-900/50 dark:hover:bg-stone-900 dark:focus:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20 rounded-xl text-sm transition-all outline-none appearance-none cursor-pointer"
              >
                <option value="moda">Moda e Vestuário</option>
                <option value="varejo">Varejo e Comércio Geral</option>
                <option value="comida">Alimentação / Gastronomia / Café</option>
                <option value="beleza">Beleza / Estética / Cosméticos</option>
                <option value="saude">Saúde / Academia / Fitness</option>
                <option value="servicos">Serviços / Profissional Liberal</option>
                <option value="outro">Outro / Geral</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-stone-500">
                <ChevronDown className="size-4" />
              </div>
            </div>
          </div>

          {/* Optional E-mail */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                E-mail de Contato
              </label>
              <span className="text-[10px] text-muted-foreground uppercase font-bold">Opcional</span>
            </div>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 size-4 text-stone-400" />
              <input
                id="email"
                type="email"
                placeholder="contato@suamarca.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-stone-100/50 hover:bg-stone-100 focus:bg-white dark:bg-stone-900/50 dark:hover:bg-stone-900 dark:focus:bg-stone-950 border border-stone-200 dark:border-stone-800 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20 rounded-xl text-sm transition-all outline-none"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-850 dark:bg-stone-100 dark:hover:bg-stone-50 text-white dark:text-stone-950 py-3.5 px-4 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer pt-4"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Salvando Perfil...</span>
              </>
            ) : (
              <>
                <span>Concluir Configuração</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  );
}
