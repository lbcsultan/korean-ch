import Link from "next/link";
import { Nature, OldVowel, OrganPicture, Strokes } from "@/components/StoryPictures";
import { T } from "@/components/T";
import { Title } from "@/components/ui";
import { FIVE_SOUNDS, PHOTOS, type Photo, PREFACE, SOURCES, TIMELINE } from "@/content/story";

export const metadata = { title: "한글 이야기 韩文的故事" };

const card = "rounded-2xl border border-line bg-card p-4";

export default function Page() {
  return (
    <div className="space-y-8">
      <Title ko="한글 이야기" zh="韩文的故事" back="/hangul/" />

      <section className="space-y-3">
        <H ko="왜 만들었을까" zh="为什么造新文字" />
        <p>很久以前，韩国人借用汉字书写，但说的是韩语。学汉字又难又花时间，大多数百姓不会写字。世宗在《训民正音》的序文里这样说：</p>
        <blockquote className={card}>
          <p lang="zh-Hant" className="text-xl leading-loose">{PREFACE.text}</p>
          <p className="mt-3 border-t border-line pt-3 text-ink-2">{PREFACE.zh}</p>
        </blockquote>
        <Photos at="preface" />
      </section>

      <section className="space-y-3">
        <H ko="걸어온 길" zh="韩文走过的路" />
        <ol className="ml-2 border-l-2 border-line">
          {TIMELINE.map((t) => (
            <li key={t.year} className="relative pb-4 pl-5 last:pb-0">
              <span className="absolute -left-[7px] top-2 size-3 rounded-full bg-accent" />
              <b className="text-lg text-accent">{t.year}</b>
              <p>{t.text}</p>
            </li>
          ))}
        </ol>
        <Photos at="history" />
        <p>“<b lang="ko">한글</b>”这个名字是 20 世纪初才开始使用的。</p>
      </section>

      <section className="space-y-3">
        <H ko="자음: 소리 나는 곳을 본떴다" zh="辅音：画出发音的部位" />
        <p>中国音韵学把声母分成牙、舌、唇、齿、喉五音。世宗也用五音分类，并且把发音部位的形状画成了五个基本字母。声音更强的，就<b className="text-jung">加一画</b>：</p>
        <p className="rounded-xl bg-accent-soft px-4 py-3"><span lang="zh-Hant" className="text-lg">ㅋ比ㄱ，聲出稍厲，故加畫。</span><br />ㅋ 和 ㄱ 相比，声音出来得稍强，所以加一画。</p>
        <Photos at="consonants" />
        <ul className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
          {FIVE_SOUNDS.map((s) => (
            <li key={s.name} className={card}>
              <div className="flex items-center gap-4">
                <div className="w-36 shrink-0"><OrganPicture letter={s.base} label={`${s.base} ${s.zh}`} /></div>
                <div>
                  <h3 className="text-xl font-bold">{s.name} <span className="text-sm font-normal text-ink-3">五行：{s.element}</span></h3>
                  <p lang="zh-Hant" className="text-lg">{s.quote}</p>
                  <p className="text-ink-2">{s.zh}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-2 border-t border-line pt-3">
                {s.steps.map((l, i) => (
                  <span key={l} className="flex items-center gap-1">
                    {i > 0 && <span className="text-ink-3">→</span>}
                    <Strokes letter={l} />
                  </span>
                ))}
                {s.odd && (
                  <span className="ml-auto flex items-center gap-1 rounded-xl border border-dashed border-line px-2">
                    <Strokes letter={s.odd.letter} className="size-10" />
                    <span className="max-w-24 text-xs text-ink-2">{s.odd.zh}</span>
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
        <p>虚线框里的 ㆁ、ㄹ、ㅿ 是例外：书里说它们虽然形状相近，却没有“声音更强”的意思。</p>
        <p>紧音 <b lang="ko">ㄲ ㄸ ㅃ ㅆ ㅉ</b> 不是加画，而是把同一个字母并排写两次。</p>
      </section>

      <section className="space-y-3">
        <H ko="모음: 하늘, 땅, 사람" zh="元音：天、地、人" />
        <div className="grid grid-cols-3 gap-2 text-center">
          {([["天", "ㆍ", "形之圓，象乎天也"], ["地", "ㅡ", "形之平，象乎地也"], ["人", "ㅣ", "形之立，象乎人也"]] as const).map(([k, l, q]) => (
            <div key={k} className="rounded-2xl border border-line bg-card p-2">
              <Nature kind={k} />
              <OldVowel letter={l} className="mx-auto size-14" />
              <b className="text-lg">{k}</b>
              <p lang="zh-Hant" className="text-xs text-ink-2">{q}</p>
            </div>
          ))}
        </div>
        <p>把圆点（天）放在横线（地）或竖线（人）的旁边，就得到其他元音。圆点后来变成了短线。两个圆点表示前面加 y 音。</p>
        <div className="grid grid-cols-4 gap-2">
          {[..."ㅗㅏㅜㅓㅛㅑㅠㅕ"].map((v) => (
            <div key={v} className="flex flex-col items-center rounded-xl border border-line bg-card py-2">
              <OldVowel letter={v} className="size-12" />
              <span className="text-sm text-ink-3">↓</span>
              <span lang="ko" className="text-3xl font-bold">{v}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <H ko="28자에서 24자로" zh="从 28 个到 24 个" />
        <p>最初有 28 个字母：17 个辅音和 11 个元音。其中 <b lang="ko">ㆍ ㅿ ㆁ ㆆ</b> 四个后来不用了，现在的基本字母是 24 个：14 个辅音和 10 个元音。</p>
        <div className="grid grid-cols-4 gap-2 text-center">
          {[["ㅿ", "반시옷"], ["ㆁ", "옛이응"], ["ㆆ", "여린히읗"], ["ㆍ", "아래아"]].map(([l, name]) => (
            <div key={l} className="flex flex-col items-center rounded-xl border border-line bg-card py-2">
              {l === "ㆍ" ? <OldVowel letter={l} className="size-12" /> : <Strokes letter={l} className="size-12" />}
              <span lang="ko" className="text-sm text-ink-2">{name}</span>
            </div>
          ))}
        </div>
        <p>其中 <b lang="ko">ㆍ</b> 用得最久，1933 年统一拼写法以后才不再使用。</p>
        <Link href="/hangul/table/" className="block rounded-xl bg-accent px-4 py-3 text-center font-bold text-on-accent"><T ko="가갸거겨 표로 연습하기" zh="用音节表练习" /></Link>
      </section>

      <section className="text-sm text-ink-3">
        <p>资料来源：</p>
        <ul>{SOURCES.map((s) => <li key={s.url}><a href={s.url} className="underline">{s.name}</a></li>)}</ul>
      </section>
    </div>
  );
}

function H({ ko, zh }: { ko: string; zh: string }) {
  return <h2 className="text-xl font-bold"><T ko={ko} zh={zh} /></h2>;
}

function Photos({ at }: { at: Photo["at"] }) {
  return PHOTOS.filter((p) => p.at === at).map((p) => (
    <figure key={p.file}>
      {/* 정적 배포라 이미지 변환 서버가 없다 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/images/hunminjeongeum/${p.file}`} alt={p.zh} width={p.width} height={p.height} loading="lazy" className={`mx-auto h-auto rounded-lg border border-line ${p.height > p.width ? "w-3/4 max-w-xs" : "w-full"}`} />
      <figcaption className="mt-2 text-sm text-ink-2">
        {p.quote && <span lang="zh-Hant" className="block text-lg text-ink">{p.quote}</span>}
        {p.zh} <a href={p.url} className="text-ink-3 underline">{p.credit}</a>
      </figcaption>
    </figure>
  ));
}
