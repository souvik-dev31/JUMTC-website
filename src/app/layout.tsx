import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Mono } from "next/font/google";
import "./globals.css";
import Providers from "../components/Providers"; // keep this client wrapper in place
import getSeo from "../lib/seo";
import Navbar from "@/components/Nav";
import { Analytics } from "@vercel/analytics/next"
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceMono = Space_Mono({
  weight: ['400', '700'],
  variable: "--font-space-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  // You can pass overrides here depending on route params or searchParams in the future.
  return await getSeo();
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Emotion insertion point for consistent client-side styling */}
        <meta name="emotion-insertion-point" content="" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${spaceMono.variable} antialiased`}
      >
        <Providers>
            {/* <Navbar /> */}
            {children}
            {/* <Footer /> */}
          </Providers>
        <Analytics />
      </body>
    </html>

  );
}
