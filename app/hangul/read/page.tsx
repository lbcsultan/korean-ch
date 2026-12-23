import { WordGrid } from "@/components/WordGrid";
import { Title } from "@/components/ui";
import { START_WORDS } from "@/content/start-words";

export const metadata = { title: "읽어 보기 试着读" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="읽어 보기" zh="试着读" back="/hangul/" />
      <p>先自己读，再点一下：先一个字一个字慢读，再整个词快读，重复三遍。</p>
      <WordGrid
        groups={[
          { ko: "받침 없는 단어", zh: "没有收音的词", list: START_WORDS.open },
          { ko: "받침 있는 단어", zh: "有收音的词", list: START_WORDS.closed },
        ]}
      />
    </div>
  );
}
