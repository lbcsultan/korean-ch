import { JoinCards, NativeCards, OneCards } from "@/components/NativeCards";
import { Overview, Title } from "@/components/ui";
import { JOIN_DECKS, NATIVE_DECKS } from "@/content/native";
import { section } from "@/content/menu";

export const metadata = { title: "고유어 固有词" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="고유어" zh="固有词" back="/" />
      <p>固有词是韩语本来就有的词，没有对应的汉字。先学一个字的词，再看它们怎样合成新词。</p>
      <Overview items={section("/native/").items}>
        <OneCards />
        <JoinCards groups={JOIN_DECKS.map(({ ko, zh, words }) => ({ ko, zh, list: words }))} />
        <NativeCards groups={NATIVE_DECKS.map(({ ko, zh, words }) => ({ ko, zh, list: words }))} />
      </Overview>
    </div>
  );
}
