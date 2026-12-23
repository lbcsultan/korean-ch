import { Builder } from "@/components/Builder";
import { NoVoice } from "@/components/Say";
import { Title } from "@/components/ui";

export const metadata = { title: "글자 조립 拼成一个字" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="글자 조립" zh="拼成一个字" back="/hangul/" />
      <ul className="list-disc space-y-1 pl-5">
        <li>竖的元音（<span lang="ko">ㅏ ㅓ ㅣ</span>）放在辅音右边：<b lang="ko">가</b></li>
        <li>横的元音（<span lang="ko">ㅗ ㅜ ㅡ</span>）放在辅音下面：<b lang="ko">고</b></li>
        <li>收音放在最下面：<b lang="ko">각、곡</b></li>
        <li>没有辅音时，用不发音的 <b lang="ko">ㅇ</b> 占位：<b lang="ko">아</b></li>
      </ul>
      <NoVoice />
      <Builder />
    </div>
  );
}
