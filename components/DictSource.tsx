import { BASIC_DICT } from "@/content/basic-dict";
import { T } from "./T";

/** 큰 사전의 출처와 이용 조건. 사전을 쓰는 화면에는 꼭 보여 준다. */
export function DictSource() {
  return (
    <p className="text-sm text-ink-2">
      <T ko="사전 자료: " zh="词典资料：" />
      <a href="https://krdict.korean.go.kr/" target="_blank" rel="noopener noreferrer" className="underline"><T ko="국립국어원 한국어기초사전" zh="韩国国立国语院《韩国语基础词典》" /></a>
      （{BASIC_DICT.date}，<a href="https://creativecommons.org/licenses/by-sa/2.0/kr/" target="_blank" rel="noopener noreferrer" className="underline">CC BY-SA 2.0 KR</a>）
      <T ko="초급·중급 단어를 골라 뜻을 줄이고 간체 한자와 해요체를 더했어요. 이렇게 고친 자료도 같은 조건으로 쓸 수 있어요." zh="。本站选取初级、中级词，缩短了释义，并加上简体汉字和“해요”形式。修改后的词典资料以相同许可提供。" />
    </p>
  );
}
