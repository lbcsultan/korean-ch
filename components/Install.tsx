"use client";

import Link from "next/link";
import { type InstallState, install, useInstall } from "@/lib/install";
import { T } from "./T";

/** 모든 화면에서 설치 이벤트를 놓치지 않고 받도록 틀에 넣어 둔다 */
export function InstallReady() {
  useInstall();
  return null;
}

const BUTTON = "flex min-h-12 w-full items-center justify-center rounded-xl bg-accent px-4 font-bold text-on-accent";

const STEPS: Record<InstallState["device"], { text: string; steps: string[] }> = {
  wechat: { text: "微信里不能安装，请先用浏览器打开。", steps: ["点右上角的“···”。", "选择“在浏览器打开”（iPhone 是“在默认浏览器中打开”）。", "在浏览器里再打开这个设置页面。"] },
  ios: { text: "iPhone 和 iPad 请用 Safari 浏览器。", steps: ["点“共享”按钮（方框加向上箭头）。", "往下找，选择“添加到主屏幕”。", "点“添加”。"] },
  android: { text: "推荐用 Chrome 或 Edge 浏览器。", steps: ["打开浏览器的菜单（⋮ 或 ≡）。", "选择“安装应用”或“添加到主屏幕”（有的浏览器写“添加到桌面”）。", "确认安装。"] },
  other: { text: "电脑上可以用 Chrome 或 Edge 安装。", steps: ["看地址栏右边有没有安装图标。", "点它，再确认安装。", "要装到手机上，请用手机的浏览器打开这个网站。"] },
};

/** 설정 화면의 설치 안내 */
export function Install() {
  const { app, ready, done, offline, device } = useInstall();
  const guide = STEPS[device];
  return (
    <div className="space-y-3">
      {app || done ? (
        <p className="rounded-xl bg-accent-soft px-4 py-3">{app ? "现在用的就是安装好的应用。" : "安装好了。以后从手机主屏幕打开就行。"}</p>
      ) : (
        <>
          <p>装到手机主屏幕后，可以像普通应用一样打开，没有网络时也能看单词和句子。</p>
          {ready ? (
            <button type="button" onClick={() => void install()} className={BUTTON}><T ko="홈 화면에 설치" zh="安装到主屏幕" /></button>
          ) : (
            <div className="rounded-xl border border-line bg-card px-4 py-3">
              <p className="font-bold">{guide.text}</p>
              <ol className="mt-1 list-decimal pl-5">{guide.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            </div>
          )}
          {device === "ios" && <p className="text-sm text-ink-2">装好的应用和 Safari 可能分开保存学习记录，建议先安装再开始学。</p>}
        </>
      )}
      {offline && (
        <p className="text-sm text-ink-2" aria-live="polite">
          {offline === "saved" ? "✓ 已经存好，没有网络也能用。发音要看手机里有没有韩语语音。" : offline === "saving" ? "正在保存离线内容……" : "离线内容没有存完，下次联网打开时会继续。"}
        </p>
      )}
    </div>
  );
}

/** 휴대폰 첫 화면의 설치 버튼. 이미 설치한 앱에서는 보이지 않는다. */
export function InstallLink() {
  const { app, ready, done } = useInstall();
  if (app || done) return null;
  const label = <><span aria-hidden className="mr-2">📱</span><T ko="홈 화면에 앱으로 설치" zh="安装到手机主屏幕" /></>;
  const style = "flex min-h-12 w-full items-center justify-center rounded-2xl border border-accent bg-card px-4 font-bold text-accent lg:hidden";
  return ready ? <button type="button" onClick={() => void install()} className={style}>{label}</button> : <Link href="/settings/#install" className={style}>{label}</Link>;
}
