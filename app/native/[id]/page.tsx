import { JoinCards, NativeCards } from "@/components/NativeCards";
import { Title } from "@/components/ui";
import { JOIN_DECKS, NATIVE_DECKS } from "@/content/native";

const DECKS = [...JOIN_DECKS, ...NATIVE_DECKS];
export const dynamicParams = false;
export const generateStaticParams = () => DECKS.map((d) => ({ id: d.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const d = DECKS.find((x) => x.id === id)!;
  return { title: `${d.ko} ${d.zh}` };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const join = JOIN_DECKS.find((d) => d.id === id);
  const native = NATIVE_DECKS.find((d) => d.id === id);
  const deck = (join ?? native)!;
  return (
    <div className="space-y-3">
      <Title ko={deck.ko} zh={deck.zh} back={join ? "/native/join/" : "/native/"} />
      {join ? <JoinCards words={join.words} /> : <NativeCards words={native!.words} />}
    </div>
  );
}
