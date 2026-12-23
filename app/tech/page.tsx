import { ThemeCards } from "@/components/ThemeCards";
import { Overview, Title } from "@/components/ui";
import { section } from "@/content/menu";
import { TECH_DECKS } from "@/content/themes";

export const metadata = { title: "전문 용어 专业术语" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="전문 용어" zh="专业术语" back="/" />
      <p>电脑、互联网、应用、物联网、信息安全和人工智能的常用词。很多是英语外来词，也有不少汉字词。</p>
      <Overview items={section("/tech/").items}>
        <ThemeCards titled decks={TECH_DECKS} />
      </Overview>
    </div>
  );
}
