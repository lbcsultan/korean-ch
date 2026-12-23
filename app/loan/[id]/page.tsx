import { LoanCards } from "@/components/LoanCards";
import { Title } from "@/components/ui";
import { LOAN_DECKS } from "@/content/loan";

export const dynamicParams = false;
export const generateStaticParams = () => LOAN_DECKS.map((d) => ({ id: d.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const d = LOAN_DECKS.find((x) => x.id === id)!;
  return { title: `${d.ko} ${d.zh}` };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const deck = LOAN_DECKS.find((d) => d.id === id)!;
  return (
    <div className="space-y-3">
      <Title ko={deck.ko} zh={deck.zh} back="/loan/" />
      <LoanCards words={deck.words} />
    </div>
  );
}
