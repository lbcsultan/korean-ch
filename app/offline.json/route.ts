import { MENU } from "@/content/menu";
import { BASIC_DICT } from "@/content/basic-dict";
import { ITEMS } from "@/lib/items";

export const dynamic = "force-static";

/** 설치한 앱이 미리 받아 둘 화면과 사전의 목록. public/sw.js 가 읽는다. build 가 바뀌면 다시 받는다. */
export function GET() {
  const pages = [
    "/", "/search/", "/translate/", "/review/", "/settings/",
    ...MENU.flatMap((s) => [s.href, ...s.items.map((x) => x.href)]),
    BASIC_DICT.path,
    ...ITEMS.filter((x) => x.kind === "sentence").map((x) => `/read/${x.id}/`),
  ];
  return Response.json({ build: String(Date.now()), pages: [...new Set(pages)] });
}
