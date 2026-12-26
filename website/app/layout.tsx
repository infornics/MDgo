import type { Metadata } from "next";
import { ReactNode } from "react";

// components and containers
import { ThemeProvider } from "@/containers";

// styles
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// fonts
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

// metadata
export const metadata: Metadata = {
  title: {
    default: "MDgo",
    template: "%s | MDgo",
  },
  description:
    "MDgo - View, edit, preview, convert to pdf and share your markdown files.",
  icons: {
    icon: "/icons/logo.png",
    apple: "/icons/logo.png",
    other: {
      rel: "icon",
      url: "/icons/logo.png",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} ${inter.variable} ${mono.variable} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
