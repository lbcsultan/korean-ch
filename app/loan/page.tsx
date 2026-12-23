import { LoanCards } from "@/components/LoanCards";
import { Overview, Title } from "@/components/ui";
import { LOAN_DECKS } from "@/content/loan";
import { section } from "@/content/menu";

export const metadata = { title: "외래어 外来词" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="외래어" zh="外来词" back="/" />
      <p>外来词大多来自英语，按读音写成韩文。中文常常按意思翻译，所以要先知道原来的词是什么。</p>
      <Overview items={section("/loan/").items}>
        <LoanCards groups={LOAN_DECKS.map(({ ko, zh, words }) => ({ ko, zh, list: words }))} />
      </Overview>
    </div>
  );
}
