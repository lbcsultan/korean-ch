import { BlockPicture } from "@/components/Pictures";
import { MenuList, Title } from "@/components/ui";
import { section } from "@/content/menu";

export const metadata = { title: "한글 안내 韩文入门" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="한글 안내" zh="韩文入门" back="/" />
      <section className="flex items-center gap-4 rounded-2xl border border-line bg-card p-4">
        <span className="shrink-0"><BlockPicture cho="ㅎ" jung="ㅏ" jong="ㄴ" layout="right" /></span>
        <div className="space-y-1">
          <p className="text-lg font-bold">韩文是拼音文字，不用一个一个背。</p>
          <p>
            <b className="text-cho">ㅎ h</b> + <b className="text-jung">ㅏ a</b> + <b className="text-jong">ㄴ n</b> = <b lang="ko">한</b> han
          </p>
          <p className="text-sm text-ink-2">和英文字母一样表示声音，只是把两到四个字母拼成一个方块字。一个方块读一个音节，和汉字一样。</p>
        </div>
      </section>
      <MenuList items={section("/hangul/").items} />
    </div>
  );
}
