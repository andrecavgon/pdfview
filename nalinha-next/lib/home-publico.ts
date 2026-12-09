import { COLUNAS_SLOT, type LinhaSlot } from "./home";
import { supabaseConfigurado } from "./supabase/config";
import { criarClientePublico } from "./supabase/publico";

/** Conteúdo guardado no editor para cada espaço da página inicial. Sem Supabase (ou sem a tabela), devolve vazio e o site usa o original. */
export async function lerSlotsPublicos(): Promise<Record<string, LinhaSlot>> {
  if (!supabaseConfigurado()) return {};
  try {
    const { data, error } = await criarClientePublico().from("home_slots").select(COLUNAS_SLOT);
    if (error || !data) return {};
    return Object.fromEntries((data as unknown as LinhaSlot[]).map((l) => [l.slot, l]));
  } catch {
    return {};
  }
}
