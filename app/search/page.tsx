import { Search } from "@/components/Search";
import { Title } from "@/components/ui";

export const metadata = { title: "단어 찾기 查单词" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="단어 찾기" zh="查单词" />
      <Search />
    </div>
  );
}
