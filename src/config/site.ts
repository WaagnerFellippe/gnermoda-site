// =====================================================================
// Configurações gerais do site — edite aqui contato, redes e Supabase.
// =====================================================================

export const site = {
  name: 'GNER.MODA',
  domain: 'https://gnermoda.com',
  email: 'contato@gnermoda.com',
  instagram: 'gner.moda',
  // Só números, com DDI 55 + DDD. Exibição formatada logo abaixo.
  whatsapp: '5511941453472',
  whatsappLabel: '(11) 94145-3472',
  description:
    'Gner é stylist e diretor de estilo: constrói a imagem de artistas em clipes, capas, editoriais e desfiles. Acervo próprio de peças para locação em produções.',
}

// Chaves públicas do Supabase (podem ficar no site; a segurança está nas regras do banco).
// Podem ser sobrescritas por variáveis de ambiente no Netlify.
export const supabaseConfig = {
  url: import.meta.env.VITE_SUPABASE_URL || 'https://djnxhpqrdpufgwlhjrmx.supabase.co',
  key: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_KxZ6OKaLmOv-Wagp-bQBtA_Cjs8_Wu-',
  bucket: 'media',
}
