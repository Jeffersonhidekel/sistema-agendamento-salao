
// ========================================
// SISTEMA DE AGENDAMENTO - SALÃO DE BELEZA
// CONEXÃO COM SUPABASE
// ========================================

// URL do projeto
const SUPABASE_URL = "https://cmjzlesaqfrghjxxosax.supabase.co";

// Chave pública (Publishable Key)
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable__q_aNl5I1z-4J4WeQsbefw_c7-eIXlJ";

// Inicializar Supabase
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

// Confirmar inicialização
console.log("Supabase inicializado com sucesso!");
