"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { setLang, useLang } from "@/lib/lang";
import { T } from "./T";

export function LangToggle() {
  const lang = useLang();
  return (
    <div role="group" aria-label="메뉴 언어 / 菜单语言" className="flex rounded-full border border-line bg-paper p-0.5">
      {(["ko", "zh"] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l === "ko" ? "ko" : "zh-CN"}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={`min-h-10 rounded-full px-3 text-sm ${lang === l ? "bg-accent font-bold text-on-accent" : "text-ink-2"}`}
        >
          {l === "ko" ? "한국어" : "中文"}
        </button>
      ))}
    </div>
  );
}

export function Header() {
  return (
    <header className="lg:hidden border-b border-line bg-card">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-2">
        <Link href="/" className="py-2 text-lg font-bold"><T ko="한자로 배우는 한국어" zh="用汉字学韩语" /></Link>
        <LangToggle />
      </div>
    </header>
  );
}

const TABS = [
  { href: "/", ko: "홈", zh: "首页" },
  { href: "/search/", ko: "단어 찾기", zh: "查单词" },
  { href: "/translate/", ko: "문장 풀이", zh: "句子解读" },
  { href: "/review/", ko: "복습", zh: "复习" },
  { href: "/settings/", ko: "설정", zh: "设置" },
];

const isOn = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href.slice(0, -1)));

interface Entry {
  ko: string;
  zh: string;
  href: string;
}

/** 넓은 화면의 왼쪽 메뉴. 지금 있는 단계는 하위 메뉴까지 펼쳐 둔다. */
export function SideNav({ menu }: { menu: (Entry & { items: Entry[] })[] }) {
  const path = usePathname();
  const inSentences = path.startsWith("/lesson/") || path.startsWith("/read/");
  const link = (on: boolean) => `block rounded-lg px-3 ${on ? "bg-accent-soft font-bold text-accent" : "hover:bg-paper"}`;
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-(--side) flex-col gap-3 overflow-y-auto border-r border-line bg-card p-3 lg:flex">
      <Link href="/" className="px-3 pt-2 text-lg font-bold"><T ko="한자로 배우는 한국어" zh="用汉字学韩语" /></Link>
      <div className="px-3"><LangToggle /></div>
      <nav className="grow">
        <ol className="space-y-0.5">
          {menu.map((s, i) => {
            const open = isOn(path, s.href) || s.items.some((x) => path === x.href) || (s.href === "/sentences/" && inSentences);
            return (
              <li key={s.href}>
                <Link href={s.href} aria-current={path === s.href ? "page" : undefined} className={`${link(path === s.href)} py-1.5 font-bold`}><span className="mr-2 text-accent">{i + 1}</span><T ko={s.ko} zh={s.zh} /></Link>
                {open && (
                  <ul className="mb-2 ml-5 border-l border-line pl-1">
                    {s.items.map((x) => <li key={x.href}><Link href={x.href} aria-current={isOn(path, x.href) ? "page" : undefined} className={`${link(isOn(path, x.href))} py-1 text-sm`}><T ko={x.ko} zh={x.zh} /></Link></li>)}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <ul className="border-t border-line pt-2">
        {TABS.slice(1).map((t) => <li key={t.href}><Link href={t.href} aria-current={isOn(path, t.href) ? "page" : undefined} className={`${link(isOn(path, t.href))} py-1.5`}><T ko={t.ko} zh={t.zh} /></Link></li>)}
      </ul>
    </aside>
  );
}

export function BottomNav() {
  const path = usePathname();
  if (path.startsWith("/read/")) return null; // 따라 읽기 화면은 아래에 자기 버튼이 있다
  return (
    <nav className="lg:hidden fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid h-14 max-w-2xl grid-cols-5">
        {TABS.map((t) => {
          const on = isOn(path, t.href);
          return (
            <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined} className={`flex items-center justify-center text-sm ${on ? "font-bold text-accent" : "text-ink-2"}`}>
              <T ko={t.ko} zh={t.zh} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
