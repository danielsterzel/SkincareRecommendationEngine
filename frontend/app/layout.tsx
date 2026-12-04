import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "./provider/provider";
import { AppToaster } from "./components/AppToaster";

export const metadata: Metadata = {
  title: "Aurelia",
  description: "Skincare optimized for you",
};

export const viewport: Viewport = {
  themeColor: "#f5f4f1",
  viewportFit: "cover",
};

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.className} h-full antialiased scroll-smooth`}>
      <body className="relative isolate flex min-h-full flex-col bg-canvas text-ink">
        <Providers>
          {children}
          <AppToaster />
        </Providers>
      </body>
    </html>
  );
}
