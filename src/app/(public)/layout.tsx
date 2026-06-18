// src/app/(public)/layout.tsx
import Navbar from "@/components/Nav";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div>
        <ScrollToTop />
        <Navbar />
        {children}
        <Footer />
    </div>
  );
}
