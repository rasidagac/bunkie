import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

import { Toaster } from "@ui/sonner";

import { ThemeProvider } from "@/components/providers/theme-provider";

export const metadata: Metadata = {
  description: "Manage your shared house expenses with ease",
  title: "Bunkie",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="grid min-h-screen grid-rows-[auto_1fr] antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
          <Toaster position="top-center" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
