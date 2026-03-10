import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Braincore AI — Smart Chat Assistant",
  description:
    "Braincore AI is a modern, intelligent chat assistant built by Proparna Das. Powered by Next.js with a sleek conversational interface.",
  keywords: [
    "Braincore AI",
    "AI Chat",
    "Next.js",
    "Chat Assistant",
    "Proparna Das",
    "Smart Assistant",
  ],
};
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
