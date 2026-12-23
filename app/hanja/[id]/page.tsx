import { HanjaCards } from "@/components/HanjaCards";
import { Title } from "@/components/ui";
import { DIFFER_DECK, HANJA_DECKS } from "@/content/hanja";

const DECKS = [...HANJA_DECKS, DIFFER_DECK];
export const dynamicParams = false;
export const generateStaticParams = () => DECKS.map((d) => ({ id: d.id }));

type Props = { params: Promise<{ id: string }> };
const find = async (params: Props["params"]) => {
  const { id } = await params;
  return DECKS.find((d) => d.id === id)!;
};

export async function generateMetadata({ params }: Props) {
  const d = await find(params);
  return { title: `${d.ko} ${d.zh}` };
}

export default async function Page({ params }: Props) {
  const d = await find(params);
  return (
    <div className="space-y-3">
      <Title ko={d.ko} zh={d.zh} back="/hanja/" />
      <HanjaCards words={d.words} />
    </div>
  );
}
