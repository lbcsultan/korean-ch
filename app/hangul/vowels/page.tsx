import { VowelCards } from "@/components/JamoCards";
import { Title } from "@/components/ui";

export const metadata = { title: "모음 元音" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="모음" zh="元音" back="/hangul/" />
      <p>点一下就能听。图是从正面看的嘴型，箭头表示嘴型的变化。</p>
      <VowelCards />
    </div>
  );
}
