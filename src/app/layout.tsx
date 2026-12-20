import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { totalTaskCount } from "@/data";
import { PwaRegister } from "@/components/pwa-register";
import { BASE_PATH, SITE_URL } from "@/lib/site";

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

const SITE_TITLE = "WeTask · 不知道做什么时，上 WeTask";
const SITE_DESCRIPTION = `WeTask 是一个开箱即用的微任务打卡站：${totalTaskCount} 个 3–25 分钟就能做完的小事，抽一个、做完、勾一下，记录连续打卡、解锁成就徽章、查看统计面板。无需注册，数据只保存在你的浏览器。`;
const OG_DESCRIPTION = `${totalTaskCount} 个 3–25 分钟就能做完的微任务，抽一个、做完、勾一下。开箱即用的打卡任务池，无需注册。`;
const TWITTER_DESCRIPTION = `${totalTaskCount} 个 3–25 分钟就能做完的微任务，抽一个、做完、勾一下。`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s · WeTask",
  },
  description: SITE_DESCRIPTION,
  keywords: ["微任务", "打卡", "习惯养成", "待办清单", "WeTask", "任务池"],
  authors: [{ name: "WeTask" }],
  creator: "WeTask",
  alternates: { canonical: "/" },
  // 图标用显式地址并手拼 BASE_PATH：静态导出下元数据里的图标链接不会自动加上子路径，
  // 而 app/apple-icon.png 在 GitHub Pages 上位于 /<repo>/ 之下。分享图交给 metadataBase 解析。
  icons: {
    icon: [{ url: `${BASE_PATH}/icon.svg`, type: "image/svg+xml" }],
    apple: [{ url: `${BASE_PATH}/apple-icon.png`, sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: SITE_URL,
    siteName: "WeTask",
    title: SITE_TITLE,
    description: OG_DESCRIPTION,
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: SITE_TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: TWITTER_DESCRIPTION,
    images: ["/opengraph-image.png"],
  },
  robots: { index: true, follow: true },
  applicationName: "WeTask",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f4" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0d0b" },
  ],
};

/** 在首屏绘制前定好主题，避免深色模式闪一下白。 */
const THEME_SCRIPT = `(function(){try{var stored=localStorage.getItem("wetask.theme");var dark=stored?stored==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=dark?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full bg-paper text-ink">
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
