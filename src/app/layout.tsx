import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: {
    default: "Smart Vision Learning — Learn the skills your future needs",
    template: "%s · Smart Vision Learning",
  },
  description:
    "Career-focused, pre-recorded courses taught by verified instructors. Built for the Smart Vision AI ecosystem with reels, quizzes, verified certificates and career-path recommendations.",
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f5f5ef",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <SiteHeader />
          <main className="min-h-[70vh]">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
