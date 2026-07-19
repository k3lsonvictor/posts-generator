-- SQL Migration for Supabase Database
-- Executar no Editor SQL do Supabase (Supabase Dashboard -> SQL Editor -> New Query -> Run)

-- 1. Adiciona coluna 'plan_active' na tabela profiles se não existir
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS plan_active BOOLEAN DEFAULT TRUE;

-- 2. Adiciona colunas de cores da marca ('primary_color' e 'secondary_color') se não existirem
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS primary_color VARCHAR(10) DEFAULT '#4f46e5',
ADD COLUMN IF NOT EXISTS secondary_color VARCHAR(10) DEFAULT '#f59e0b';

-- Comentários explicativos sobre as colunas
COMMENT ON COLUMN profiles.plan_active IS 'Indica se o plano de assinatura do usuário está ativo';
COMMENT ON COLUMN profiles.primary_color IS 'Código HEX da cor principal da marca do usuário';
COMMENT ON COLUMN profiles.secondary_color IS 'Código HEX da cor secundária da marca do usuário';
