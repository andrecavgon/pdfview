import { IMAGEM_MAX_BYTES, IMAGENS_BUCKET, detetarImagem } from "./blog";
import type { criarClienteServidor } from "./supabase/server";

export type Cliente = Awaited<ReturnType<typeof criarClienteServidor>>;
export type ImagemLida = { ficheiro: File; bytes: Uint8Array; ext: string; mime: string };

/** Valida o ficheiro de imagem (tamanho e tipo verdadeiro) antes de qualquer gravação. null = não veio ficheiro. */
export async function lerImagem(f: FormData, campo = "image"): Promise<{ erro: string } | ImagemLida | null> {
  const bruto = f.get(campo);
  if (!(bruto instanceof File) || bruto.size === 0) return null;
  if (bruto.size > IMAGEM_MAX_BYTES) return { erro: "A imagem é demasiado grande. O máximo são 5 MB." };
  const bytes = new Uint8Array(await bruto.arrayBuffer());
  const tipo = detetarImagem(bytes);
  if (!tipo) return { erro: "O ficheiro não é uma imagem válida. Usa JPG, PNG, WebP ou GIF." };
  return { ficheiro: bruto, bytes, ...tipo };
}

/** Envia a imagem para o Supabase Storage com a sessão do editor e devolve o caminho guardado. */
export async function enviarImagem(
  supabase: Cliente,
  img: { bytes: Uint8Array; ext: string; mime: string },
  pasta = "",
): Promise<{ caminho: string } | { erro: string }> {
  const caminho = `${pasta}${new Date().getUTCFullYear()}/${crypto.randomUUID()}.${img.ext}`;
  const { error } = await supabase.storage.from(IMAGENS_BUCKET).upload(caminho, img.bytes, { contentType: img.mime, upsert: false, cacheControl: "31536000" });
  if (error) {
    if (/bucket not found/i.test(error.message ?? "")) {
      return { erro: "O armazenamento de imagens ainda não existe no Supabase. Corre o SQL de supabase/blog_images.sql e tenta outra vez." };
    }
    if (/row-level security|unauthorized|not allowed|policy/i.test(error.message ?? "")) {
      return { erro: "O Supabase recusou o envio da imagem. Confirma que o UID do editor no SQL das imagens é o de BLOG_EDITOR_USER_ID." };
    }
    return { erro: "Não foi possível enviar a imagem. Tenta outra vez." };
  }
  return { caminho };
}

/** Apaga uma imagem antiga; uma falha aqui não impede a gravação. */
export async function apagarImagem(supabase: Cliente, caminho: string | null | undefined) {
  if (!caminho) return;
  try {
    await supabase.storage.from(IMAGENS_BUCKET).remove([caminho]);
  } catch {
    // fica um ficheiro órfão, sem consequências para o site
  }
}
