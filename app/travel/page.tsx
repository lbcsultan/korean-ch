import { ThemeCards } from "@/components/ThemeCards";
import { Overview, Title } from "@/components/ui";
import { section } from "@/content/menu";
import { TRAVEL_DECKS } from "@/content/themes";

export const metadata = { title: "한국 여행 단어 韩国旅行词汇" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="한국 여행 단어" zh="韩国旅行词汇" back="/" />
      <p>在韩国街头、车站、餐厅常见的词。地名、品牌名和人名用中文里通行的叫法。</p>
      <Overview items={section("/travel/").items}>
        <ThemeCards titled decks={TRAVEL_DECKS} />
      </Overview>
    </div>
  );
}
