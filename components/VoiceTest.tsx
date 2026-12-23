"use client";

import { useEffect, useState } from "react";
import { T } from "./T";

type Heard = "yes" | "no" | null;
const SAMPLE = "안녕하세요. 한국어를 배워요.";
const isKo = (v: SpeechSynthesisVoice) => /^kor?([-_]|$)/i.test(v.lang);

/** 화면을 연 프로그램. 앱 안의 브라우저를 가려내는 것이 목적이다. */
function whereAmI(ua: string) {
  const inApp = /MicroMessenger/i.test(ua) ? "微信" : /\bQQ\//i.test(ua) ? "QQ" : /Weibo/i.test(ua) ? "微博" : /DingTalk/i.test(ua) ? "钉钉" : /aweme|BytedanceWebview/i.test(ua) ? "抖音" : /; wv\)/.test(ua) ? "App 内置浏览器" : "";
  const os = /iPhone|iPad|iPod/.test(ua) ? "iOS" : /HarmonyOS|OpenHarmony/i.test(ua) ? "HarmonyOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "macOS" : "其他";
  const browser =
    inApp ||
    (/UCBrowser/i.test(ua) ? "UC" : /MQQBrowser/i.test(ua) ? "QQ 浏览器" : /baidu/i.test(ua) ? "百度" : /MiuiBrowser/i.test(ua) ? "小米浏览器" : /HuaweiBrowser/i.test(ua) ? "华为浏览器" : /SamsungBrowser/i.test(ua) ? "三星浏览器" : /Edg/i.test(ua) ? "Edge" : /Firefox|FxiOS/i.test(ua) ? "Firefox" : /Chrome|CriOS/i.test(ua) ? "Chrome" : /Safari/i.test(ua) ? "Safari" : "其他");
  return { inApp, os, browser };
}

/** 이 기기가 한국어를 읽어 줄 수 있는지 시험하고, 결과를 복사해 보낼 수 있게 한다 */
export function VoiceTest() {
  const [env, setEnv] = useState<{ ua: string; supported: boolean } | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [log, setLog] = useState("");
  const [heard, setHeard] = useState<Heard>(null);
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);

  useEffect(() => {
    const synth = window.speechSynthesis as SpeechSynthesis | undefined;
    const load = () => {
      setEnv({ ua: navigator.userAgent, supported: !!synth && "SpeechSynthesisUtterance" in window });
      setVoices(synth?.getVoices() ?? []);
    };
    // 음성 목록은 늦게 오는 기기가 많아 몇 번 다시 본다
    const timers = [0, 500, 2000, 5000].map((ms) => setTimeout(load, ms));
    synth?.addEventListener?.("voiceschanged", load);
    return () => {
      timers.forEach(clearTimeout);
      synth?.removeEventListener?.("voiceschanged", load);
      synth?.cancel();
    };
  }, []);

  if (!env) return <p className="text-ink-3">正在检查……</p>;
  const { inApp, os, browser } = whereAmI(env.ua);
  const korean = voices.filter(isKo);

  function test(voice?: SpeechSynthesisVoice) {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(SAMPLE);
    u.lang = "ko-KR";
    if (voice) u.voice = voice;
    const name = voice?.name ?? "只指定韩语";
    setHeard(null);
    setLog(`${name}: 没有反应`);
    u.onstart = () => setLog(`${name}: 已开始`);
    u.onend = () => setLog(`${name}: 已读完`);
    u.onerror = (e) => setLog(`${name}: 错误 ${e.error}`);
    synth.speak(u);
  }

  const report = [
    `设备: ${os} / ${browser}`,
    `语音功能: ${env.supported ? "有" : "没有"}`,
    `语音总数: ${voices.length}, 韩语: ${korean.map((v) => `${v.name}${v.localService ? "" : "（联网）"}`).join(", ") || "没有"}`,
    `试听: ${log || "没有试"}`,
    `听到韩语: ${heard === "yes" ? "是" : heard === "no" ? "否" : "没有回答"}`,
    `UA: ${env.ua}`,
  ].join("\n");

  const fix = inApp
    ? `您正在${inApp}里打开本页。请点右上角的菜单，选择“在浏览器打开”，再试一次。`
    : os === "iOS" || os === "macOS"
      ? "苹果设备一般自带韩语语音。请先关闭静音并调高音量。仍然没有时，在系统设置的“辅助功能”里找到朗读或语音内容，下载韩语语音。"
      : os === "Windows"
        ? "请用 Edge 打开本页。或者在 Windows 设置的“时间和语言”→“语音”→“管理语音”里添加韩语。"
        : "请用 Chrome 打开本页。仍然没有时，在手机设置里搜索“文字转语音”，查看语音引擎能否下载韩语。";

  return (
    <div className="space-y-4">
      <dl className="divide-y divide-line rounded-2xl border border-line bg-card px-4">
        <Row name="设备">{os} / {browser}</Row>
        <Row name="语音功能">{env.supported ? "有" : "没有"}</Row>
        <Row name="韩语语音">{korean.length ? `${korean.length} 个` : "没有找到"}</Row>
      </dl>

      {env.supported && (
        <section className="space-y-2">
          <h3 className="font-bold"><T ko="들어 보기" zh="试听" /></h3>
          <p lang="ko" className="text-xl">{SAMPLE}</p>
          {korean.map((v) => (
            <Play key={v.voiceURI + v.name} onClick={() => test(v)}>🔊 {v.name}{!v.localService && <span className="text-sm text-ink-3"> · 需要联网</span>}</Play>
          ))}
          {!korean.length && <Play onClick={() => test()}>🔊 直接试一次</Play>}
          {log && (
            <div className="rounded-xl bg-accent-soft px-4 py-3">
              <p role="status" className="text-sm">{log}</p>
              <p className="mt-1 font-bold">听到韩语了吗？</p>
              <div className="mt-2 flex gap-2">
                {(["yes", "no"] as const).map((h) => (
                  <button key={h} type="button" aria-pressed={heard === h} onClick={() => setHeard(h)} className={`min-h-11 rounded-xl border border-line px-5 ${heard === h ? "bg-accent font-bold text-on-accent" : "bg-card"}`}>
                    {h === "yes" ? "听到了" : "没听到"}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {(!korean.length || heard === "no") && (
        <section className="rounded-2xl border border-line bg-card p-4">
          <h3 className="font-bold"><T ko="소리가 나지 않을 때" zh="没有声音怎么办" /></h3>
          <p>{fix}</p>
        </section>
      )}

      <section className="space-y-2">
        <h3 className="font-bold"><T ko="시험 결과" zh="测试结果" /></h3>
        <pre className="whitespace-pre-wrap break-all rounded-xl border border-line bg-card p-3 text-sm select-all">{report}</pre>
        <button
          type="button"
          className="min-h-12 w-full rounded-xl bg-accent font-bold text-on-accent"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(report);
              setCopied("ok");
            } catch {
              setCopied("fail");
            }
          }}
        >
          <T ko="결과 복사하기" zh="复制结果" />
        </button>
        {copied && <p role="status" className="text-sm text-ink-2">{copied === "ok" ? "已复制。" : "无法自动复制，请长按上面的文字复制。"}</p>}
      </section>
    </div>
  );
}

function Row({ name, children }: { name: string; children: React.ReactNode }) {
  return <div className="flex gap-4 py-2"><dt className="w-20 shrink-0 text-ink-3">{name}</dt><dd>{children}</dd></div>;
}
function Play(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...props} className="block min-h-12 w-full rounded-xl border border-line bg-card px-4 py-2 text-left" />;
}
