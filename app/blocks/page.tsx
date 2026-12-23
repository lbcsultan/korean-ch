import { BlockCards } from "@/components/BlockCards";
import { Overview, Title } from "@/components/ui";
import { BLOCK_DECKS } from "@/content/blocks";
import { section } from "@/content/menu";

export const metadata = { title: "합성어 合成词" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="합성어 (단어 조립)" zh="合成词（拼词）" back="/" />
      <p>韩语的长词大多是由短词拼起来的。认识每一块，就能猜出整个词的意思。固有词、汉字词和外来词可以混在一起。</p>
      <Overview items={section("/blocks/").items}>
        <BlockCards groups={BLOCK_DECKS.map(({ ko, zh, words }) => ({ ko, zh, list: words }))} />
      </Overview>
    </div>
  );
}
