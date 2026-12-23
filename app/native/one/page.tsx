import Link from "next/link";
import { T } from "@/components/T";
import { OneCards } from "@/components/NativeCards";
import { Title } from "@/components/ui";

export const metadata = { title: "한 글자 단어 一个字的词" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="한 글자 단어" zh="一个字的词" back="/native/" />
      <p>点一下就能听：慢读、快读，重复三遍。有的词有几个意思，要看上下文。</p>
      <OneCards />
      <Link href="/native/join/" className="block rounded-xl bg-accent px-4 py-3 text-center font-bold text-on-accent"><T ko="합쳐서 만든 단어로 가기" zh="去学合成新词" /></Link>
    </div>
  );
}
