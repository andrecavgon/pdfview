import { Footer } from "@/components/Footer";
import { FormsSim } from "@/components/FormsSim";
import { Header } from "@/components/Header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="page">
      <Header />
      <main>{children}</main>
      <Footer />
      <FormsSim />
    </div>
  );
}
