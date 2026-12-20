import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Playfair_Display, Raleway } from "next/font/google";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import RegisterSW from "@/components/pwa/register-sw";
import MobileAccessHint from "@/components/dev/mobile-access-hint";
import { Toaster } from "@/components/ui/toaster";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const raleway = Raleway({
  subsets: ["latin"],
  variable: "--font-raleway",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Queens | Colorimetría y visagismo",
  description:
    "Estudio boutique de asesoría de imagen: sesión de colorimetría y visagismo frente al espejo, con diagnóstico personalizado.",
  applicationName: "Queens",
  appleWebApp: {
    capable: true,
    title: "Queens",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#f4eee4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${playfair.variable} ${raleway.variable} flex min-h-screen flex-col bg-[#faf7f2] text-neutral-950 antialiased`}>
        <MobileAccessHint />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster />
        <RegisterSW />
      </body>
    </html>
  );
}
