import Link from "next/link";
import { InstallNotice } from "@/components/Install";
import { T } from "@/components/T";
import { MenuList } from "@/components/ui";
import { MENU } from "@/content/menu";

export default function Page() {
  return (
    <div data-wide className="space-y-4">
      <h1 className="text-2xl font-bold"><T ko="한글부터 문장까지" zh="从韩文字母到句子" /></h1>
      <InstallNotice />
      <div className="lg:hidden"><MenuList items={MENU} /></div>
      <ol className="hidden gap-3 lg:grid lg:grid-cols-2 xl:grid-cols-3">
        {MENU.map((s, i) => (
          <li key={s.href} className="rounded-2xl border border-line bg-card p-4">
            <Link href={s.href} className="block">
              <span className="text-xl font-bold"><span className="mr-2 text-accent">{i + 1}</span><T ko={s.ko} zh={s.zh} /></span>
              <span lang="ko" className="block text-2xl text-ink-2">{s.sample}</span>
            </Link>
            <ul className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-3">
              {s.items.map((x) => <li key={x.href}><Link href={x.href} className="block rounded-lg bg-accent-soft px-2.5 py-1 text-sm hover:text-accent"><T ko={x.ko} zh={x.zh} /></Link></li>)}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
