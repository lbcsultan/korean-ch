import { ThemeCards } from "@/components/ThemeCards";
import { Title } from "@/components/ui";
import { TRAVEL_DECKS } from "@/content/themes";

export const dynamicParams = false;
export const generateStaticParams = () => TRAVEL_DECKS.map((d) => ({ id: d.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const d = TRAVEL_DECKS.find((x) => x.id === id)!;
  return { title: `${d.ko} ${d.zh}` };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const deck = TRAVEL_DECKS.find((d) => d.id === id)!;
  return (
    <div className="space-y-3">
      <Title ko={deck.ko} zh={deck.zh} back="/travel/" />
      <ThemeCards decks={[deck]} />
    </div>
  );
}
