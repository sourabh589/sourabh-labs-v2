import { AmbientBackdrop } from "@/components/glass/AmbientBackdrop";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <AmbientBackdrop />
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 sm:px-6 sm:pt-14">
        {children}
      </main>
      <Footer />
    </div>
  );
}
