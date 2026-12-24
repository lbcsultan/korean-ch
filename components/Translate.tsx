"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { analyze, bookOf, sentencesOf } from "@/lib/analyze";
import { ENTRIES } from "@/lib/dictionary";
import { canTranslate, translate } from "@/lib/translator";
import { useBasic } from "@/lib/useBasic";
import { DictSource } from "./DictSource";
import { Sentences } from "./Sentences";
import { T } from "./T";

const MAX = 300;
const SAMPLES = ["오늘 날씨가 정말 좋아요.", "내일 친구하고 영화를 볼 거예요.", "이 근처에 지하철역이 있어요?"];
/** 번역 사이트. 누를 때만 문장이 그 사이트로 간다 */
const papago = (q: string) => `https://papago.naver.com/?sk=ko&tk=zh-CN&st=${encodeURIComponent(q)}`;
const baidu = (q: string) => `https://fanyi.baidu.com/#kor/zh/${encodeURIComponent(q)}`;

const SITE = "flex min-h-12 items-center gap-1.5 rounded-xl border border-line bg-card px-4 font-bold";
/** 같은 한국어는 한 번만 센다 */
const WORDS = ENTRIES.map((x) => x.ko);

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

  const basic = useBasic();
  const book = useMemo(() => (Array.isArray(basic) ? bookOf(basic) : undefined), [basic]);
  const count = useMemo(() => new Set([...WORDS, ...(Array.isArray(basic) ? basic.map((x) => x.ko) : [])]).size, [basic]);
  const views = useMemo(() => sentencesOf(text).map((s, i) => analyze(s, `own${i}`, book)), [text, book]);
  const sentences = views.map((v) => ({ ...v, zh: v.zh || done[v.ko] || "" }));
  const unknown = [...new Set(sentences.flatMap((s) => s.words.filter((w) => w.missing).map((w) => w.ko)))];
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

      {sentences.length > 0 && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {able && left.length > 0 && (
              <button type="button" disabled={busy !== null} onClick={go} className="min-h-12 rounded-xl bg-accent px-4 font-bold text-on-accent">
                {busy ?? <T ko="중국어로 번역" zh="翻译成中文" />}
              </button>
            )}
            <a href={papago(text.trim())} target="_blank" rel="noopener noreferrer" className={SITE}><T ko="파파고로 번역하기" zh="用 Papago 翻译" /> ↗</a>
            <a href={baidu(text.trim())} target="_blank" rel="noopener noreferrer" className={SITE}><T ko="바이두 번역" zh="百度翻译" /> ↗</a>
            <button type="button" onClick={() => void navigator.clipboard?.writeText(text.trim()).then(() => setCopied(true), () => {})} className={SITE}>{copied ? <T ko="복사했어요" zh="已复制" /> : <T ko="문장 복사" zh="复制句子" />}</button>
          </div>
          {failed && <p role="alert"><T ko="이번에는 번역하지 못했어요. 다시 누르거나 번역 사이트를 이용하세요." zh="这次没有翻译成功。请再试一次，或者用翻译网站。" /></p>}
          <p className="text-sm text-ink-2"><T ko="번역 사이트를 누르면 넣은 문장이 그 사이트로 보내져요. 문장이 비어 있으면 복사해서 붙여 넣으세요." zh="点翻译网站后，句子会发送给那个网站。如果那边是空的，请复制句子再粘贴。" /></p>
          {!basic && <p className="text-sm text-ink-2" role="status"><T ko="큰 사전을 불러오는 중이에요." zh="正在加载大词典。" /></p>}
          {basic === "failed" && <p className="text-sm text-ink-2" role="status"><T ko="큰 사전을 불러오지 못해 앱의 단어장으로만 풀이했어요. 인터넷에 연결하고 다시 열어 주세요." zh="大词典没有加载成功，现在只用本站词库解读。请连接网络后重新打开。" /></p>}
          {basic && unknown.length > 0 && (
            <p className="rounded-xl border border-dashed border-jung px-4 py-2">
              <T ko="단어장에 없는 말이 있어요. 뜻은 번역 사이트에서 확인하세요:" zh="有些词不在本站词库里，请到翻译网站查意思：" /> <b lang="ko">{unknown.join(", ")}</b>
            </p>
          )}
        </div>
      )}

      {sentences.length > 0 && <Sentences own groups={[{ id: "own", sentences }]} />}

      <aside className="rounded-xl bg-accent-soft px-4 py-3 text-sm">
        <p className="font-bold"><T ko="공부용으로만 써 주세요" zh="仅供学习使用" /></p>
        <ul className="mt-1 list-disc space-y-0.5 pl-5">
          <li><T ko={`이 앱의 단어장에는 한국어 단어가 ${count.toLocaleString("en")}개 있어요. 없는 단어는 뜻이 나오지 않아요.`} zh={`本站词库有 ${count} 个韩语单词，词库里没有的词不会显示意思。`} /></li>
          <li><T ko="단어 풀이는 자동으로 맞춘 것이라 문장에 맞지 않는 뜻이 나올 수 있고, 기계 번역도 틀릴 수 있어요." zh="单词是自动对照的，意思可能不符合句子；机器翻译也可能出错。" /></li>
          <li><T ko="계약, 진료, 신고처럼 중요한 일에는 쓰지 말고 전문 번역을 이용하세요." zh="合同、看病、报警等重要的事情请不要依靠本站，请找专业翻译。" /></li>
        </ul>
      </aside>
      <DictSource />
    </div>
  );
}
