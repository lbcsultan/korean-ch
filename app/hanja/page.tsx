import { HanjaCards } from "@/components/HanjaCards";
import { Overview, Title } from "@/components/ui";
import { HANJA_DECKS } from "@/content/hanja";
import { section } from "@/content/menu";

export const metadata = { title: "한자어 汉字词" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="한자어" zh="汉字词" back="/" />
      <p>很多韩语词来自汉字。知道每个汉字的韩语读音，就能猜出很多新词。</p>
      <Overview items={section("/hanja/").items}>
        <HanjaCards groups={HANJA_DECKS.map(({ ko, zh, words }) => ({ ko, zh, list: words }))} />
      </Overview>
    </div>
  );
}
