import Link from "next/link";
import { T } from "@/components/T";
import { WordGrid } from "@/components/WordGrid";
import { Title } from "@/components/ui";
import { LOAN_DECKS, LOAN_RULES } from "@/content/loan";

export const metadata = { title: "외래어 읽는 법 外来词的读法" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="외래어 읽는 법" zh="外来词的读法" back="/loan/" />
      <p>知道英语的音怎样变成韩文，就能猜出很多词。点一下单词就能听。</p>
      <WordGrid groups={LOAN_RULES} />
      <Link href={`/loan/${LOAN_DECKS[0].id}/`} className="block rounded-xl bg-accent px-4 py-3 text-center font-bold text-on-accent"><T ko="단어 카드로 가기" zh="去学单词卡片" /></Link>
    </div>
  );
}
