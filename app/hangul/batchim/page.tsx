import { SyllableTable } from "@/components/SyllableTable";
import { Title } from "@/components/ui";

export const metadata = { title: "받침 가갸거겨 표 收音音节表" };

export default function Page() {
  return (
    <div className="space-y-3">
      <Title ko="받침 가갸거겨 표" zh="收音音节表" back="/hangul/" />
      <p>收音写在字的最下面。写法很多，但只有七种声音。选一个收音来练习。</p>
      <SyllableTable withFinal />
    </div>
  );
}
