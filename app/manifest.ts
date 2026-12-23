import type { MetadataRoute } from "next";

export const dynamic = "force-static";

/** 홈 화면에 설치했을 때의 이름, 아이콘, 모양 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "한자로 배우는 한국어 用汉字学韩语",
    short_name: "用汉字学韩语",
    description: "从韩文字母到汉字词、句子，用汉字学韩语。",
    lang: "zh-CN",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f6f8f7",
    theme_color: "#0b6b57",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
