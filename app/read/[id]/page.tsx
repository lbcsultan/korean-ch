import { Reader } from "@/components/Reader";
import { ITEMS } from "@/lib/items";

const SENTENCES = ITEMS.filter((it) => it.kind === "sentence");

export const dynamicParams = false;
export const generateStaticParams = () => SENTENCES.map((it) => ({ id: it.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return { title: SENTENCES.find((it) => it.id === id)!.ko };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const i = SENTENCES.findIndex((it) => it.id === id);
  return <Reader key={id} item={SENTENCES[i]} next={SENTENCES[i + 1]?.id} />;
}
