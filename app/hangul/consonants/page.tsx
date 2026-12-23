import { ConsonantCards } from "@/components/JamoCards";
import { Say } from "@/components/Say";
import { T } from "@/components/T";
import { Title } from "@/components/ui";
import { join } from "@/lib/hangul";

export const metadata = { title: "자음 辅音" };

const withA = (cho: string) => join({ cho, jung: "ㅏ", jong: "" });
/** 여린 소리, 숨이 센 소리, 목을 조이는 소리 */
const TRIOS = [["ㄱ", "ㅋ", "ㄲ"], ["ㄷ", "ㅌ", "ㄸ"], ["ㅂ", "ㅍ", "ㅃ"], ["ㅈ", "ㅊ", "ㅉ"], ["ㅅ", "", "ㅆ"]];

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="자음" zh="辅音" back="/hangul/" />
      <p>辅音不能单独读，所以都加上元音 <b lang="ko" className="text-jung">ㅏ</b>（a）来听。</p>
      <ConsonantCards />
      <section>
        <h2 className="mb-2 text-lg font-bold"><T ko="세 가지 소리 비교" zh="比较三种声音" /></h2>
        <table className="w-full table-fixed rounded-2xl border border-line bg-card text-center">
          <thead className="text-sm text-ink-3"><tr><th className="py-2 font-normal">松音（气流弱）</th><th className="font-normal">送气音（气流强）</th><th className="font-normal">紧音（不送气）</th></tr></thead>
          <tbody>
            {TRIOS.map((t) => (
              <tr key={t[0]} className="border-t border-line">
                {t.map((c, i) => <td key={i} className="p-1">{c && <Say text={withA(c)} className="h-12 w-full rounded-lg text-2xl font-bold"><span lang="ko">{withA(c)}</span></Say>}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
