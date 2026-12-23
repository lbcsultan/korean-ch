import type { Origin } from "@/content/blocks";
import { T } from "./T";

/** 조각의 출신별 색과 이름 */
export const ORIGIN: Record<Origin, { ko: string; zh: string; text: string; box: string }> = {
  native: { ko: "고유어", zh: "固有词", text: "text-cho", box: "bg-cho/10" },
  hanja: { ko: "한자어", zh: "汉字词", text: "text-jung", box: "bg-jung/10" },
  loan: { ko: "외래어", zh: "外来词", text: "text-jong", box: "bg-jong/10" },
};

/** 여러 출신의 조각이 섞인 말 */
export const MIXED = { ko: "섞인 말", zh: "混合词", text: "text-ink-2", box: "bg-paper" };

export function Origins({ mixed }: { mixed?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-2 text-sm">
      {[...Object.values(ORIGIN), ...(mixed ? [MIXED] : [])].map((o) => <li key={o.ko} className={`rounded-full px-3 py-1 font-bold ${o.box} ${o.text}`}><T ko={o.ko} zh={o.zh} /></li>)}
    </ul>
  );
}
