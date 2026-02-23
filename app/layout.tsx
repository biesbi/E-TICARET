
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/context/CartContext";
import { WishlistProvider } from "@/lib/context/WishlistContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { Toaster } from "react-hot-toast";

import LayoutGuard from "@/components/LayoutGuard";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "biesbi",
  description: "En kaliteli Başiskele fındıkları, doğrudan bahçeden kapınıza. Sürlü, kabuklu, çiğ ve kavrulmuş premium fındık çeşitleri.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className={inter.className}>
        <CartProvider>
          <WishlistProvider>
            <LayoutGuard>
              {children}
            </LayoutGuard>
          </WishlistProvider>
        </CartProvider>
        <Toaster position="top-center" />
        <WhatsAppButton />
      </body>
    </html>
  );
}
