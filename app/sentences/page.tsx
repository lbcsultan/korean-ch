import Link from "next/link";
import { Sentences } from "@/components/Sentences";
import { T } from "@/components/T";
import { Title } from "@/components/ui";
import { SITUATIONS } from "@/lib/sentences";

export const metadata = { title: "문장 句子" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="문장" zh="句子" back="/" />
      <ul className="flex flex-wrap gap-1.5 lg:hidden">
        {SITUATIONS.map((s) => <li key={s.id}><Link href={`/lesson/${s.id}/`} className="flex min-h-11 items-center rounded-full border border-line bg-card px-4"><T ko={s.ko} zh={s.zh} /></Link></li>)}
      </ul>
      <Sentences groups={SITUATIONS.map(({ id, ko, zh, sentences }) => ({ id, ko, zh, sentences }))} />
    </div>
  );
}
