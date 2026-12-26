-- =====================================================================
-- 07 · Categoria "Bolsas" no acervo
-- Rode depois dos arquivos 01–06. Pode rodar de novo sem duplicar nada.
-- =====================================================================

alter type public.piece_category add value if not exists 'bolsas' after 'acessorios';
