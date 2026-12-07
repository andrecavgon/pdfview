/** Variáveis de ambiente do Supabase. Os valores nunca são escritos nos registos ou mensagens, só os nomes em falta. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export function supabaseConfigurado(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}

/** Nomes das variáveis necessárias que ainda estão vazias. */
export function variaveisEmFalta(): string[] {
  const falta: string[] = [];
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) falta.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) falta.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  if (!process.env.BLOG_EDITOR_USER_ID) falta.push("BLOG_EDITOR_USER_ID");
  return falta;
}
