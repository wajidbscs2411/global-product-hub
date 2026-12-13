
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Global Product Hub | Explore Products Worldwide",
    template: "%s | Global Product Hub",
  },
  description:
    "Discover product collections from the USA, UK, Canada, Germany, France, Italy and Spain. Explore global products in one place.",
  applicationName: "Global Product Hub",
  keywords: [
    "Global Product Hub",
    "Global Products",
    "Product Collections",
    "USA Products",
    "UK Products",
    "Canada Products",
    "Germany Products",
    "France Products",
    "Italy Products",
    "Spain Products",
  ],
  authors: [{ name: "Global Product Hub" }],
  creator: "Global Product Hub",
  openGraph: {
    title: "Global Product Hub",
    description:
      "Explore product collections from seven countries around the world.",
    siteName: "Global Product Hub",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080f1d",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
