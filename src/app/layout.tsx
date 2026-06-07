import type { Metadata } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Beauty Journal",
  description: "Sistem Pencatatan Perawatan Skincare Berbasis Web",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${playfair.variable} ${dmSans.variable} font-body antialiased`}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: "#fff",
              color: "#1e1b4b",
              borderRadius: "12px",
              border: "1px solid #ede9fe",
              fontFamily: "var(--font-body)",
              fontSize: "14px",
              boxShadow: "0 8px 32px rgba(139, 92, 246, 0.12)",
            },
            success: {
              iconTheme: {
                primary: "#8b5cf6",
                secondary: "#fff",
              },
            },
            error: {
              iconTheme: {
                primary: "#f43f5e",
                secondary: "#fff",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
