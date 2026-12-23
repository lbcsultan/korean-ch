import { SyllableTable } from "@/components/SyllableTable";
import { Title } from "@/components/ui";

export const metadata = { title: "가갸거겨 표 音节表" };

export default function Page() {
  return (
    <div className="space-y-3">
      <Title ko="가갸거겨 표" zh="音节表" back="/hangul/" />
      <SyllableTable />
    </div>
  );
}
