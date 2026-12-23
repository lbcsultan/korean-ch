import type { Organ } from "../components/StoryPictures";

/** 한글 이야기. 중국어는 Claude가 쓴 초안이며 원어민 검수가 필요하다. */

/** 《훈민정음》 세종 서문. 끝 글자는 1940년 발견 뒤 보충하며 矣로 잘못 적혔고, 원래 耳로 본다. */
export const PREFACE = {
  text: "國之語音，異乎中國，與文字不相流通。故愚民有所欲言，而終不得伸其情者多矣。予為此憫然，新制二十八字，欲使人人易習，便於日用耳。",
  zh: "我国的语音和中国不同，用汉字不能互相沟通。所以百姓有话想说，最终却不能表达自己意思的人很多。我为此感到怜悯，新造了二十八个字，只是想让人人容易学会，方便每天使用。",
};

export const TIMELINE: { year: string; text: string }[] = [
  { year: "1443", text: "朝鲜第四代国王世宗创制了新文字，名叫“训民正音”，意思是“教百姓的正确的声音”。" },
  { year: "1446", text: "《训民正音》一书完成。世宗写了序文，郑麟趾等八位学者写了解说和例子，说明每个字母是怎么造出来的。" },
  { year: "1894", text: "朝廷开始规定公文以韩文为主。在这之前，官方文书主要用汉文。" },
  { year: "1896", text: "用韩文印刷的《独立新闻》创刊。" },
  { year: "1928", text: "纪念日的名称从“가갸날”改为“한글날”（韩文节）。“가갸”就是音节表开头的两个字。" },
  { year: "1933", text: "《韩文拼写法统一案》公布，成为今天拼写法的基础。" },
  { year: "1940", text: "失传已久的《训民正音》解例本在安东被发现，人们才确认了字母的造字原理。现藏于涧松美术馆，是韩国国宝。" },
  { year: "1997", text: "《训民正音》解例本列入联合国教科文组织《世界记忆名录》。" },
];

export interface Sound {
  name: string;
  element: string;
  base: Organ;
  quote: string;
  zh: string;
  /** 획을 더해 만든 차례 */
  steps: string[];
  odd?: { letter: string; zh: string };
}

/** 아, 설, 순, 치, 후 */
export const FIVE_SOUNDS: Sound[] = [
  { name: "牙音", element: "木", base: "ㄱ", quote: "象舌根閉喉之形", zh: "舌根抬起，堵住喉咙的样子。", steps: ["ㄱ", "ㅋ"], odd: { letter: "ㆁ", zh: "ng 音，现在写成 ㅇ" } },
  { name: "舌音", element: "火", base: "ㄴ", quote: "象舌附上腭之形", zh: "舌尖贴住上腭的样子。", steps: ["ㄴ", "ㄷ", "ㅌ"], odd: { letter: "ㄹ", zh: "半舌音" } },
  { name: "唇音", element: "土", base: "ㅁ", quote: "象口形", zh: "嘴的样子，和汉字“口”一样。", steps: ["ㅁ", "ㅂ", "ㅍ"] },
  { name: "齿音", element: "金", base: "ㅅ", quote: "象齒形", zh: "牙齿的样子。", steps: ["ㅅ", "ㅈ", "ㅊ"], odd: { letter: "ㅿ", zh: "半齿音，现在不用" } },
  { name: "喉音", element: "水", base: "ㅇ", quote: "象喉形", zh: "喉咙的样子，是圆的。", steps: ["ㅇ", "ㆆ", "ㅎ"] },
];

export const SOURCES = [
  { name: "《訓民正音》原文（维基文库）", url: "https://ko.wikisource.org/wiki/%ED%9B%88%EB%AF%BC%EC%A0%95%EC%9D%8C" },
  { name: "韩国民族文化大百科：训民正音", url: "https://encykorea.aks.ac.kr/Article/E0065805" },
  { name: "韩国国家记录院：韩文政策年表", url: "https://theme.archives.go.kr/next/hangeulPolicy/chronology.do" },
];

/**
 * 사진. 파일은 public/images/hunminjeongeum/ 에 넣고 여기에 적으면 화면에 나온다.
 * 공개할 앱이므로 출처와 이용 조건을 확인한 것만 적는다.
 */
export interface Photo {
  file: string;
  /** 어느 부분에 보일지 */
  at: "preface" | "history" | "consonants";
  width: number;
  height: number;
  /** 사진 속의 원문 */
  quote?: string;
  zh: string;
  credit: string;
  url: string;
}
export const PHOTOS: Photo[] = [
  {
    file: "eonhae-preface.jpg", at: "preface", width: 459, height: 664,
    zh: "《训民正音》谚解本第一页（1568 年重刊本）。右起第一行是书名“世宗御制训民正音”，汉字旁边用小字标着韩文读音。",
    credit: "Wikimedia Commons，公有领域", url: "https://commons.wikimedia.org/wiki/File:Hunminjeongeum_Eonhae_01.jpg",
  },
  {
    file: "sillok-1443.jpg", at: "history", width: 440, height: 705,
    quote: "是月，上親制諺文二十八字……是謂訓民正音。",
    zh: "《世宗实录》1443 年农历十二月的记录：这个月，国王亲自创制了二十八个谚文字母，叫作“训民正音”。见左边最后几行。",
    credit: "Wikimedia Commons，公有领域", url: "https://commons.wikimedia.org/wiki/File:Ida_d102042a00.jpg",
  },
  {
    file: "haerye-consonants.jpg", at: "consonants", width: 696, height: 547,
    quote: "牙音ㄱ，象舌根閉喉之形。舌音ㄴ，象舌附上腭之形。",
    zh: "《训民正音》解例本（后来的复制本）。从右页第四行开始，说明了 ㄱ、ㄴ、ㅁ、ㅅ、ㅇ 的来历和加画的方法。",
    credit: "Wikimedia Commons，公有领域", url: "https://commons.wikimedia.org/wiki/File:Hunminjeongeum_Haerye_07.jpg",
  },
];
