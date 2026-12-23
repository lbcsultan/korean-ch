import { Install } from "@/components/Install";
import { LangToggle } from "@/components/Nav";
import { T } from "@/components/T";
import { Title } from "@/components/ui";
import { VoiceTest } from "@/components/VoiceTest";

export const metadata = { title: "설정 设置" };

export default function Page() {
  return (
    <div className="space-y-6">
      <Title ko="설정" zh="设置" />
      <section className="flex items-center justify-between">
        <h2 className="text-lg font-bold"><T ko="메뉴 언어" zh="菜单语言" /></h2>
        <LangToggle />
      </section>
      <section id="install" className="scroll-mt-4 space-y-3">
        <h2 className="text-lg font-bold"><T ko="앱으로 설치" zh="安装成应用" /></h2>
        <Install />
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-bold"><T ko="발음 시험" zh="韩语语音测试" /></h2>
        <VoiceTest />
      </section>
    </div>
  );
}
