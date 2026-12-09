import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { exigirEditor } from "@/lib/auth";
import { SLOT_POR_CHAVE } from "@/lib/home";
import { lerSlotsPublicos } from "@/lib/home-publico";
import { SlotForm } from "@/components/admin/SlotForm";

export const metadata: Metadata = { title: "Editar espaço" };
export const dynamic = "force-dynamic";

export default async function EditarEspaco({ params }: { params: Promise<{ slot: string }> }) {
  await exigirEditor();
  const { slot } = await params;
  const def = SLOT_POR_CHAVE[slot];
  if (!def) notFound();
  const slots = await lerSlotsPublicos();
  return (
    <>
      <div className="adm-cab"><h1>{def.rotulo}</h1></div>
      <SlotForm def={def} linha={slots[slot] ?? null} />
    </>
  );
}
