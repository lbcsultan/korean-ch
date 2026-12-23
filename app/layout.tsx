import type { Metadata, Viewport } from "next";
import { InstallReady } from "@/components/Install";
import { BottomNav, Header, SideNav } from "@/components/Nav";
import { MENU } from "@/content/menu";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "한자로 배우는 한국어 用汉字学韩语", template: "%s · 用汉字学韩语" },
  description: "从韩文字母到汉字词、句子，用汉字学韩语。",
  appleWebApp: { capable: true, title: "用汉字学韩语", statusBarStyle: "default" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b6b57" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="group/body min-h-dvh pl-(--side)">
        <SideNav menu={MENU.map(({ ko, zh, href, items }) => ({ ko, zh, href, items: items.map((x) => ({ ko: x.ko, zh: x.zh, href: x.href })) }))} />
        <Header />
        <main className="mx-auto max-w-2xl px-4 pt-4 lg:max-w-4xl lg:pb-10 lg:group-has-data-wide/body:max-w-7xl pb-24">{children}</main>
        <BottomNav />
        <InstallReady />
      </body>
    </html>
  );
}
