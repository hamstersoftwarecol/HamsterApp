import type { Metadata } from "next";
import { JetBrains_Mono, Montserrat } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });
const jetbrainsMono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HamsterApp",
  description: "Busca, compara y compra vuelos en pesos colombianos.",
};

// Next.js exige export default en los layouts del App Router.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${montserrat.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <header className="border-b border-line bg-surface-000">
          <div className="mx-auto flex h-16 max-w-6xl items-center px-4">
            <Link href="/" className="text-2xl font-extrabold lowercase tracking-tight" aria-label="HamsterApp, inicio">
              hamster<span className="text-brand">app</span>
            </Link>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
