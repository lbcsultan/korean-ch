import { type Layout } from "@/lib/table";

type Shape = "a" | "eo" | "o" | "u" | "eu" | "i" | "e";
/** 앞에서 본 입 모양: 입술 너비, 벌린 높이 */
const SHAPE: Record<Shape, [w: number, h: number]> = { a: [17, 15], eo: [13, 11], o: [8, 8], u: [6, 5], eu: [19, 2], i: [19, 4], e: [17, 8] };
const VOWEL: Record<string, Shape[]> = {
  ㅏ: ["a"], ㅓ: ["eo"], ㅗ: ["o"], ㅜ: ["u"], ㅡ: ["eu"], ㅣ: ["i"], ㅐ: ["e"], ㅔ: ["e"],
  ㅑ: ["i", "a"], ㅕ: ["i", "eo"], ㅛ: ["i", "o"], ㅠ: ["i", "u"], ㅒ: ["i", "e"], ㅖ: ["i", "e"],
  ㅘ: ["o", "a"], ㅙ: ["o", "e"], ㅚ: ["o", "e"], ㅝ: ["u", "eo"], ㅞ: ["u", "e"], ㅟ: ["u", "i"], ㅢ: ["eu", "i"],
};

/** 모음의 입 모양. 두 소리가 이어지는 모음은 화살표로 잇는다. */
export function Mouth({ vowel, className = "h-11" }: { vowel: string; className?: string }) {
  const shapes = VOWEL[vowel];
  const width = shapes.length * 56 + (shapes.length - 1) * 14;
  return (
    <svg viewBox={`0 0 ${width} 48`} className={className} aria-hidden="true">
      {shapes.map((s, i) => {
        const [w, h] = SHAPE[s];
        const x = 28 + i * 70;
        return (
          <g key={i}>
            <ellipse cx={x} cy="24" rx={w + 6} ry={h + 5} fill="var(--mouth)" />
            <ellipse cx={x} cy="24" rx={w} ry={h} fill="var(--mouth-in)" />
            {i > 0 && <path d={`M${x - 42} 24h11m-4 -4l4 4l-4 4`} fill="none" stroke="var(--ink-3)" strokeWidth="2" />}
          </g>
        );
      })}
    </svg>
  );
}

/** 글자가 조립되는 칸. 자음, 모음, 받침이 놓이는 자리를 색으로 보여 준다. */
export function BlockPicture({ cho, jung, jong, layout }: { cho: string; jung: string; jong: string; layout: Layout }) {
  const bottom = jong ? 66 : 100;
  const area = { x: 0, y: 0, w: 100, h: bottom };
  const c = layout === "right" ? { ...area, w: 54 } : layout === "below" ? { ...area, h: bottom * 0.56 } : { ...area, w: 58, h: bottom * 0.58 };
  const box = (b: typeof area, ch: string, color: string, tx = b.x + b.w / 2, ty = b.y + b.h / 2) => (
    <>
      <rect x={b.x + 1.5} y={b.y + 1.5} width={b.w - 3} height={b.h - 3} rx="5" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="1.5" />
      <text x={tx} y={ty} fill={color} fontSize={Math.min(b.w, b.h, 46) * 0.72} fontWeight="700" textAnchor="middle" dominantBaseline="central">{ch}</text>
    </>
  );
  return (
    <svg viewBox="0 0 100 100" lang="ko" className="size-36" role="img" aria-label={[cho, jung, jong].filter(Boolean).join(" + ")}>
      {layout === "both" ? (
        <>
          <path d={`M60 1.5H98.5V${bottom - 1.5}H1.5V${bottom * 0.6}H60Z`} fill="var(--jung)" fillOpacity="0.14" stroke="var(--jung)" strokeWidth="1.5" strokeLinejoin="round" />
          <text x="79" y={bottom * 0.72} fill="var(--jung)" fontSize="26" fontWeight="700" textAnchor="middle" dominantBaseline="central">{jung}</text>
        </>
      ) : layout === "right" ? (
        box({ x: 54, y: 0, w: 46, h: bottom }, jung, "var(--jung)")
      ) : (
        box({ x: 0, y: bottom * 0.56, w: 100, h: bottom * 0.44 }, jung, "var(--jung)")
      )}
      {box(c, cho, "var(--cho)")}
      {jong && box({ x: 0, y: 66, w: 100, h: 34 }, jong, "var(--jong)")}
    </svg>
  );
}
