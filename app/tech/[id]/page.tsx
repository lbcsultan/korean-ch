import { ThemeCards } from "@/components/ThemeCards";
import { Title } from "@/components/ui";
import { TECH_DECKS } from "@/content/themes";

export const dynamicParams = false;
export const generateStaticParams = () => TECH_DECKS.map((d) => ({ id: d.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const d = TECH_DECKS.find((x) => x.id === id)!;
  return { title: `${d.ko} ${d.zh}` };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const deck = TECH_DECKS.find((d) => d.id === id)!;
  return (
    <div className="space-y-3">
      <Title ko={deck.ko} zh={deck.zh} back="/tech/" />
      <ThemeCards decks={[deck]} />
    </div>
  );
}
