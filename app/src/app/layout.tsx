import type { Metadata } from "next";
import { EB_Garamond, Cinzel, Great_Vibes } from "next/font/google";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { GlobalNotifications } from "@/components/providers/GlobalNotifications";
import { LicenseProvider } from "@/lib/licensing/LicenseContext";
import { ThemeProvider } from "@/lib/theme";
import { PaperProvider } from "@/lib/paper";
import { TypographyProvider } from "@/lib/typography";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

// Primary body font - Classic serif for reading
const ebGaramond = EB_Garamond({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

// UI font - Elegant display font for buttons/labels
const cinzel = Cinzel({
  variable: "--font-ui",
  subsets: ["latin"],
  display: "swap",
});

// Heading font - Calligraphy for titles
const greatVibes = Great_Vibes({
  weight: "400",
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BiblesVoice",
  description: "Hear the Word come alive - Premium Bible audio with natural voices",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${ebGaramond.variable} ${cinzel.variable} ${greatVibes.variable} antialiased`}
      >
        <SessionProvider>
          <LicenseProvider>
            <ThemeProvider>
              <PaperProvider>
                <TypographyProvider>
                  <ToastProvider>
                    {children}
                    <GlobalNotifications />
                  </ToastProvider>
                </TypographyProvider>
              </PaperProvider>
            </ThemeProvider>
          </LicenseProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
