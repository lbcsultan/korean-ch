"use client";

/** 브라우저에 들어 있는 번역기(Translator API). 2026-12 기준 데스크톱 Chrome 138+, Edge 148+, 일부 안드로이드 Chrome 에만 있다. */
interface BrowserTranslator {
  translate(text: string): Promise<string>;
}
interface TranslatorApi {
  availability(pair: Pair): Promise<"unavailable" | "downloadable" | "downloading" | "available">;
  create(options: Pair & { monitor?: (m: EventTarget) => void }): Promise<BrowserTranslator>;
}
interface Pair {
  sourceLanguage: string;
  targetLanguage: string;
}
const PAIR: Pair = { sourceLanguage: "ko", targetLanguage: "zh" };
const api = () => (globalThis as { Translator?: TranslatorApi }).Translator;

export async function canTranslate(): Promise<boolean> {
  try {
    return (await api()?.availability(PAIR)) !== "unavailable" && Boolean(api());
  } catch {
    return false;
  }
}

let ready: Promise<BrowserTranslator> | null = null;

/** 한국어 문장들을 중국어로. 처음 한 번은 브라우저가 언어 자료를 내려받으므로 사용자가 누른 뒤에 불러야 한다. */
export async function translate(texts: string[], onDownload: (part: number) => void): Promise<string[]> {
  ready ??= api()!.create({ ...PAIR, monitor: (m) => m.addEventListener("downloadprogress", (e) => onDownload((e as ProgressEvent).loaded)) });
  try {
    const t = await ready;
    const out: string[] = [];
    for (const x of texts) out.push(await t.translate(x));
    return out;
  } catch (e) {
    ready = null; // 다음에 다시 시도할 수 있게 한다
    throw e;
  }
}
