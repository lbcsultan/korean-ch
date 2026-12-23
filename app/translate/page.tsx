import { Translate } from "@/components/Translate";
import { Title } from "@/components/ui";

export const metadata = { title: "문장 풀이 句子解读" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="문장 풀이" zh="句子解读" />
      <Translate />
    </div>
  );
}
