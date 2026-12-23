import { JoinCards } from "@/components/NativeCards";
import { Overview, Title } from "@/components/ui";
import { JOIN_DECKS } from "@/content/native";

export const metadata = { title: "합쳐서 만든 단어 合成新词" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="합쳐서 만든 단어" zh="合成新词" back="/native/" />
      <p>和汉语一样，韩语也把两个词合起来造新词。“眼睛＋水”就是“眼泪”。</p>
      <Overview items={JOIN_DECKS.map((d) => ({ ko: d.ko, zh: d.zh, sample: d.words.slice(0, 2).map((x) => `${x.parts[0].ko} + ${x.parts[1].ko} = ${x.ko}`).join(" · "), href: `/native/${d.id}/` }))}>
        <JoinCards groups={JOIN_DECKS.map(({ ko, zh, words }) => ({ ko, zh, list: words }))} />
      </Overview>
    </div>
  );
}
