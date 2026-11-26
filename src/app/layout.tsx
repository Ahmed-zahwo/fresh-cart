
import type { Metadata } from "next";
import { Exo } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import Header from "@/components/layout/Header";
import BenefitsStrip from "@/components/layout/BenefitsStrip";
import Footer from "@/components/layout/Footer";

const exo = Exo({
  variable: "--font-exo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "FreshCart | Online Shopping",
  description:
    "FreshCart - Your one-stop destination for quality products.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${exo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          <Header />
          {children}
          <BenefitsStrip />
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
