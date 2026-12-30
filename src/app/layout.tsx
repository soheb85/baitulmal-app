import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import AppShell from "@/components/layout/AppShell";
import Feedback from "@/components/ui/Feedback";

const inter = Inter({ subsets: ["latin"], variable: "--face-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--face-outfit" });

export const metadata: Metadata = {
  title: "Baitulmal App",
  description: "Baitulmal families, ration distribution and collections",
};

// Colours the phone's status bar to match the page
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0f0c" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${outfit.variable} font-sans antialiased bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100`}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AppShell>{children}</AppShell>
          <Feedback />
        </ThemeProvider>
      </body>
    </html>
  );
}
