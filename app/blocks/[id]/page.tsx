import { BlockCards } from "@/components/BlockCards";
import { Title } from "@/components/ui";
import { BLOCK_DECKS } from "@/content/blocks";

export const dynamicParams = false;
export const generateStaticParams = () => BLOCK_DECKS.map((d) => ({ id: d.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const d = BLOCK_DECKS.find((x) => x.id === id)!;
  return { title: `${d.ko} ${d.zh}` };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const deck = BLOCK_DECKS.find((d) => d.id === id)!;
  return (
    <div className="space-y-3">
      <Title ko={deck.ko} zh={deck.zh} back="/blocks/" />
      <BlockCards words={deck.words} />
    </div>
  );
}
