import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import { SessionProvider } from "@/components/providers/session-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dauda Fawaz Adebayo | IT Student | UI/UX Designer | Software Developer",
  description: "Personal portfolio of Dauda Fawaz Adebayo - IT Student, UI/UX Designer, and Software Developer. Explore my projects, designs, and skills.",
  keywords: ["Dauda Fawaz Adebayo", "Portfolio", "UI/UX Designer", "Software Developer", "IT Student"],
  authors: [{ name: "Dauda Fawaz Adebayo" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Dauda Fawaz Adebayo | Portfolio",
    description: "IT Student | UI/UX Designer | Software Developer",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <SessionProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <QueryProvider>
              {children}
              <Toaster richColors position="top-right" />
            </QueryProvider>
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
