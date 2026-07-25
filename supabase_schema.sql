-- ========================================================
-- SCRIPT COMPLETO DE CONFIGURAÇÃO E CORREÇÃO RLS DO SUPABASE
-- Execute este script no SQL Editor do Supabase (Dashboard -> SQL Editor -> New Query -> Run)
-- ========================================================

-- 1. Criação / Atualização da tabela 'profiles'
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  logo_url TEXT,
  contact_number TEXT,
  instagram_profile TEXT,
  primary_color VARCHAR(10) DEFAULT '#4f46e5',
  secondary_color VARCHAR(10) DEFAULT '#f59e0b',
  niche TEXT DEFAULT 'moda',
  credits INT DEFAULT 30,
  plan_active BOOLEAN DEFAULT TRUE,
  is_approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Garantia de colunas em bancos existentes
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS plan_active BOOLEAN DEFAULT TRUE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS primary_color VARCHAR(10) DEFAULT '#4f46e5';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS secondary_color VARCHAR(10) DEFAULT '#f59e0b';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_approved BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS niche TEXT DEFAULT 'moda';

-- Habilita RLS na tabela 'profiles'
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Políticas para a tabela 'profiles'
DROP POLICY IF EXISTS "Permitir leitura de profiles por usuarios autenticados" ON public.profiles;
CREATE POLICY "Permitir leitura de profiles por usuarios autenticados"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Permitir insercao e edicao do proprio perfil" ON public.profiles;
CREATE POLICY "Permitir insercao e edicao do proprio perfil"
ON public.profiles FOR ALL
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);


-- 2. Configuração do Bucket 'logos' no Supabase Storage
INSERT INTO storage.buckets (id, name, public)
VALUES ('logos', 'logos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Habilita RLS na tabela do Storage (storage.objects)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 3. Políticas de RLS para o Storage (storage.objects) no bucket 'logos'

-- Permite upload (INSERT) para usuários autenticados
DROP POLICY IF EXISTS "Permitir upload de logo para usuarios autenticados" ON storage.objects;
CREATE POLICY "Permitir upload de logo para usuarios autenticados"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'logos');

-- Permite leitura pública (SELECT) das imagens de logo
DROP POLICY IF EXISTS "Permitir leitura publica de logos" ON storage.objects;
CREATE POLICY "Permitir leitura publica de logos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'logos');

-- Permite atualização (UPDATE) de logos para usuários autenticados
DROP POLICY IF EXISTS "Permitir atualizacao de logo para usuarios autenticados" ON storage.objects;
CREATE POLICY "Permitir atualizacao de logo para usuarios autenticados"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'logos')
WITH CHECK (bucket_id = 'logos');

-- Permite exclusão (DELETE) de logos para usuários autenticados
DROP POLICY IF EXISTS "Permitir exclusao de logo para usuarios autenticados" ON storage.objects;
CREATE POLICY "Permitir exclusao de logo para usuarios autenticados"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'logos');


-- ========================================================
-- 4. Criação da Tabela de Logs de Gerações (geracoes_logs)
-- ========================================================
CREATE TABLE IF NOT EXISTS public.geracoes_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id TEXT NOT NULL,
  category TEXT,
  format TEXT NOT NULL,
  has_human_model BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilita Row Level Security (RLS)
ALTER TABLE public.geracoes_logs ENABLE ROW LEVEL SECURITY;

-- Permite inserção por usuários autenticados e anônimos
DROP POLICY IF EXISTS "Permitir insercao de logs por usuarios" ON public.geracoes_logs;
CREATE POLICY "Permitir insercao de logs por usuarios"
ON public.geracoes_logs FOR INSERT
TO authenticated, anon
WITH CHECK (true);

-- Permite leitura de logs por usuários autenticados
DROP POLICY IF EXISTS "Permitir leitura de logs por usuarios autenticados" ON public.geracoes_logs;
CREATE POLICY "Permitir leitura de logs por usuarios autenticados"
ON public.geracoes_logs FOR SELECT
TO authenticated
USING (true);

