import { exigirEditor } from "@/lib/auth";
import { DashNav } from "@/components/admin/DashNav";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const editor = await exigirEditor();
  return (
    <div className="adm-quadro">
      <DashNav email={editor.email} />
      <main className="adm-conteudo">{children}</main>
    </div>
  );
}
