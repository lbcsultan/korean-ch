"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { analyze, sentencesOf } from "@/lib/analyze";
import { canTranslate, translate } from "@/lib/translator";
import { Sentences } from "./Sentences";
import { T } from "./T";

const MAX = 300;
const SAMPLES = ["오늘 날씨가 정말 좋아요.", "내일 친구하고 영화를 볼 거예요.", "이 근처에 지하철역이 있어요?"];
/** 번역 사이트. 누를 때만 문장이 그 사이트로 간다 */
const SITES = [
  { name: "百度翻译", url: (q: string) => `https://fanyi.baidu.com/#kor/zh/${q}` },
  { name: "Papago", url: (q: string) => `https://papago.naver.com/?sk=ko&tk=zh-CN&st=${q}` },
];

/** 아무 한국어 문장이나 넣으면 읽어 주고, 단어를 풀어 주고, 되는 브라우저에서는 번역한다 */
export function Translate() {
  const [text, setText] = useState("");
  const [able, setAble] = useState<boolean | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const run = useRef(0);

  useEffect(() => {
    let on = true;
    void canTranslate().then((x) => on && setAble(x));
    return () => {
      on = false;
    };
  }, []);

  const views = useMemo(() => sentencesOf(text).map((s, i) => analyze(s, `own${i}`)), [text]);
  const sentences = views.map((v) => ({ ...v, zh: v.zh || done[v.ko] || "" }));
  const left = sentences.filter((s) => !s.zh).map((s) => s.ko);

  function change(next: string) {
    run.current++;
    setBusy(null);
    setFailed(false);
    setCopied(false);
    setText(next);
  }

  async function go() {
    const id = ++run.current;
    setFailed(false);
    setBusy("正在翻译……");
    try {
      const out = await translate(left, (part) => id === run.current && setBusy(part < 1 ? `第一次使用，正在下载语言包 ${Math.round(part * 100)}%` : "正在翻译……"));
      setDone((d) => ({ ...d, ...Object.fromEntries(left.map((ko, i) => [ko, out[i]])) }));
    } catch {
      if (id === run.current) setFailed(true);
    }
    if (id === run.current) setBusy(null);
  }

  return (
    <div className="space-y-4">
      <textarea
        lang="ko"
        value={text}
        onChange={(e) => change(e.target.value)}
        maxLength={MAX}
        rows={3}
        aria-label="한국어 문장 / 韩语句子"
        placeholder="한국어 문장을 넣으세요 / 输入或粘贴韩语句子"
        className="block w-full rounded-2xl border border-line bg-card px-4 py-3 text-2xl leading-snug"
      />
      {!text && (
        <ul className="flex flex-wrap gap-2">
          {SAMPLES.map((x) => <li key={x}><button type="button" lang="ko" onClick={() => change(x)} className="min-h-11 rounded-xl border border-line bg-card px-4 text-left text-lg">{x}</button></li>)}
        </ul>
      )}
      {text && !sentences.length && <p>请输入韩语句子。</p>}

      {left.length > 0 && (
        <div className="space-y-2">
          {able && (
            <button type="button" disabled={busy !== null} onClick={go} className="min-h-12 w-full rounded-xl bg-accent px-4 font-bold text-on-accent sm:w-auto">
              {busy ?? <T ko="중국어로 번역" zh="翻译成中文" />}
            </button>
          )}
          {failed && <p role="alert">这次没有翻译成功。请再试一次，或者用下面的翻译网站。</p>}
          {(able === false || failed) && (
            <div className="rounded-2xl border border-line bg-card px-4 py-3">
              <p>{able === false && "这个浏览器没有内置翻译。"}可以看下面每个词的意思，也可以打开翻译网站（句子会发送给那个网站）：</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SITES.map((s) => <a key={s.name} href={s.url(encodeURIComponent(left.join(" ")))} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center rounded-xl border border-line bg-paper px-4 font-bold">{s.name} ↗</a>)}
                <button type="button" onClick={() => void navigator.clipboard?.writeText(left.join(" ")).then(() => setCopied(true), () => {})} className="min-h-11 rounded-xl border border-line bg-paper px-4 font-bold">{copied ? <T ko="복사했어요" zh="已复制" /> : <T ko="문장 복사" zh="复制句子" />}</button>
              </div>
            </div>
          )}
        </div>
      )}

      {sentences.length > 0 && <Sentences own groups={[{ id: "own", sentences }]} />}
      {sentences.length > 0 && <p className="text-sm text-ink-2">单词是按本站词库自动对照的，机器翻译也可能出错，请当作参考。</p>}
    </div>
  );
}
