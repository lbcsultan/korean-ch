import { Sentences } from "@/components/Sentences";
import { WordGrid } from "@/components/WordGrid";
import { Title } from "@/components/ui";
import { SITUATIONS } from "@/lib/sentences";

export const dynamicParams = false;
export const generateStaticParams = () => SITUATIONS.map((s) => ({ id: s.id }));

type Props = { params: Promise<{ id: string }> };
const find = async (params: Props["params"]) => {
  const { id } = await params;
  return SITUATIONS.find((s) => s.id === id)!;
};

export async function generateMetadata({ params }: Props) {
  const s = await find(params);
  return { title: `${s.ko} ${s.zh}` };
}

export default async function Page({ params }: Props) {
  const { id, ko, zh, sentences, words } = await find(params);
  return (
    <div className="space-y-6">
      <Title ko={ko} zh={zh} back="/sentences/" />
      <Sentences groups={[{ id, sentences }]} />
      <WordGrid groups={[{ ko: "이 상황의 단어", zh: "这个场景的单词", list: words }]} />
    </div>
  );
}
