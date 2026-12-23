import Link from "next/link";
import { T } from "./T";

export interface Label {
  ko: string;
  zh: string;
}

export function Title({ ko, zh, back }: Label & { back?: string }) {
  return (
    <div>
      {back && <Link href={back} className="inline-block py-1 text-sm text-accent lg:hidden">← <T ko="뒤로" zh="返回" /></Link>}
      <h1 className="text-2xl font-bold"><T ko={ko} zh={zh} /></h1>
    </div>
  );
}

/** 목록. 휴대폰에서는 줄을 이어 붙이고 넓은 화면에서는 두 칸으로 나눈다. */
export const LIST = "divide-y divide-line rounded-2xl border border-line bg-card lg:grid lg:grid-cols-2 lg:gap-2 lg:divide-y-0 lg:border-0 lg:bg-transparent";
export const LIST_ITEM = "lg:rounded-2xl lg:border lg:border-line lg:bg-card";

export function MenuList({ items }: { items: (Label & { href: string; sample: string })[] }) {
  return (
    <ol className={LIST}>
      {items.map((m, i) => (
        <li key={m.ko} className={LIST_ITEM}>
          <Link href={m.href} className="flex items-center gap-3 px-4 py-3">
            <span className="w-6 shrink-0 text-center font-bold text-accent">{i + 1}</span>
            <span className="grow">
              <span className="block text-lg font-bold"><T ko={m.ko} zh={m.zh} /></span>
              <span lang="ko" className="text-sm text-ink-3">{m.sample}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** 단계의 첫 화면. 휴대폰에는 하위 메뉴를, 넓은 화면에는 모든 묶음의 카드를 한꺼번에 보여 준다. */
export function Overview({ items, children }: { items: (Label & { href: string; sample: string })[]; children: React.ReactNode }) {
  return (
    <>
      <div className="lg:hidden"><MenuList items={items} /></div>
      <div className="hidden space-y-6 lg:block">{children}</div>
    </>
  );
}
