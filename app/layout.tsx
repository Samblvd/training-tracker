import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { LessonIntegration } from "@/components/lesson-integration";
import "./globals.css";

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");

export const metadata: Metadata = {
  title: "训练助手",
  description: "组数记录、等长计时、组间休息控制。",
  manifest: `${basePath}/manifest.webmanifest`,
  applicationName: "训练助手",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "训练助手",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: `${basePath}/icon`, sizes: "512x512", type: "image/png" }],
    apple: [{ url: `${basePath}/apple-icon`, sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="zh-CN"
      className="h-full"
      style={{
        "--font-ui": '"Noto Sans SC", "Microsoft YaHei", sans-serif',
        "--font-mono": '"IBM Plex Mono", ui-monospace, monospace',
      } as CSSProperties}
    >
      <body className="min-h-full font-sans antialiased">
        <LessonIntegration />
        {children}
      </body>
    </html>
  );
}
