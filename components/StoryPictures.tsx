/** 한글 이야기에 쓰는 그림. 모두 이 앱을 위해 직접 그렸다. */

/** 자음의 획. 앞 글자에 더해진 획은 add 에 둔다. (60 x 60 칸) */
const STROKES: Record<string, { base: string; add?: string }> = {
  ㄱ: { base: "M13 14H46V50" },
  ㅋ: { base: "M13 14H46V50", add: "M13 32H46" },
  ㆁ: { base: "M30 20a15 15 0 1 0 .1 0M30 20V7" },
  ㄴ: { base: "M14 12V47H49" },
  ㄷ: { base: "M14 12V47H49", add: "M14 12H49" },
  ㅌ: { base: "M14 12V47H49M14 12H49", add: "M14 29.5H49" },
  ㄹ: { base: "M13 11H46V29H13V48H48" },
  ㅁ: { base: "M14 14H46V46H14Z" },
  ㅂ: { base: "M14 25H46V50H14Z", add: "M14 25V8M46 25V8" },
  ㅍ: { base: "M21 14H39V46H21Z", add: "M21 14H7M39 14H53M21 46H7M39 46H53" },
  ㅅ: { base: "M30 12L12 49M30 12L48 49" },
  ㅈ: { base: "M30 14L12 49M30 14L48 49", add: "M12 14H48" },
  ㅊ: { base: "M30 19L12 50M30 19L48 50M12 19H48", add: "M30 19V6" },
  ㅿ: { base: "M30 12L11 48H49Z" },
  ㅇ: { base: "M30 14a16 16 0 1 0 .1 0" },
  ㆆ: { base: "M30 21a14 14 0 1 0 .1 0", add: "M12 13H48" },
  ㅎ: { base: "M30 25a12.5 12.5 0 1 0 .1 0M12 17H48", add: "M30 17V5" },
};

/** 획으로 그린 자음. 새로 더해진 획만 다른 색으로 보인다. */
export function Strokes({ letter, className = "size-14" }: { letter: string; className?: string }) {
  const s = STROKES[letter];
  return (
    <svg viewBox="0 0 60 60" className={className} role="img" aria-label={letter} fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
      <path d={s.base} stroke="var(--ink)" />
      {s.add && <path d={s.add} stroke="var(--jung)" />}
    </svg>
  );
}

export type Organ = "ㄱ" | "ㄴ" | "ㅁ" | "ㅅ" | "ㅇ";
const REST = "M62 146C64 132 84 124 106 125C128 127 140 142 139 176L100 171C80 166 66 158 62 146Z";
const TONGUE: Record<Organ, string> = {
  ㄱ: "M62 148C72 142 88 138 97 124C103 109 112 97 124 96C138 98 143 130 139 176L100 171C80 166 66 160 62 148Z",
  ㄴ: "M59 108C61 101 69 102 71 114C74 134 92 137 108 134C130 131 141 148 139 176L100 171C74 166 58 150 59 108Z",
  ㅁ: REST, ㅅ: REST, ㅇ: REST,
};
/** 발음 기관 위에 겹쳐 보이는 글자 */
const OVERLAY: Record<Organ, string> = {
  ㄱ: "M90 104H134V158",
  ㄴ: "M65 106V146H122",
  ㅁ: "M22 104H50V138H22Z",
  ㅅ: "M55 104L42 144M55 104L70 144",
  ㅇ: "M152 138a13 13 0 1 0 .1 0",
};

/** 옆에서 본 입안. 글자가 본뜬 자리를 색으로 겹쳐 보여 준다. */
export function OrganPicture({ letter, label }: { letter: Organ; label: string }) {
  const closed = letter === "ㅁ";
  return (
    <svg viewBox="8 4 188 196" className="w-full max-w-44" role="img" aria-label={label}>
      {/* 얼굴 옆모습 */}
      <path d="M74 6C56 18 48 38 46 56C44 66 28 80 23 90C22 97 34 97 39 99C40 104 31 108 31 114C31 119 38 120 40 121C38 123 33 126 34 132C35 137 42 138 42 143C38 152 42 164 56 168C74 172 92 176 98 200H188C182 170 194 120 192 74C190 34 160 4 120 4C102 4 86 4 74 6Z" fill="var(--skin)" />
      {/* 콧길 */}
      <path d="M42 95C50 82 60 74 84 72C120 69 150 74 160 98L150 104C142 90 126 86 104 86C80 86 62 90 52 97Z" fill="var(--air)" />
      {/* 입안과 목구멍 */}
      <path d="M46 121C54 103 84 95 116 96C132 97 142 106 146 118L150 104L160 98C166 126 164 160 168 200H142L139 170C120 168 70 164 56 146Z" fill="var(--air)" />
      <path d={TONGUE[letter]} fill="var(--mouth)" />
      {/* 이 */}
      <path d="M46 104L57 101L52 122Z M49 146L60 148L53 128Z" fill={letter === "ㅅ" ? "#fff" : "var(--card)"} stroke="var(--ink-3)" strokeWidth="1" />
      {/* 입술 */}
      <path d={closed ? "M40 104C28 106 28 118 34 120C28 122 30 136 42 137C47 130 47 112 40 104Z" : "M40 101C29 105 28 115 38 118C44 116 46 108 40 101Z M42 142C32 138 31 129 39 126C46 128 47 136 42 142Z"} fill="var(--lip)" />
      <path d={OVERLAY[letter]} fill="none" stroke="var(--card)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      <path d={OVERLAY[letter]} fill="none" stroke="var(--cho)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 하늘, 땅, 사람과 거기서 나온 모음의 첫 모습 */
const VOWEL: Record<string, { lines: string; dots: [number, number][] }> = {
  ㆍ: { lines: "", dots: [[30, 30]] },
  ㅡ: { lines: "M10 30H50", dots: [] },
  ㅣ: { lines: "M30 10V50", dots: [] },
  ㅗ: { lines: "M10 40H50", dots: [[30, 24]] },
  ㅏ: { lines: "M22 10V50", dots: [[39, 30]] },
  ㅜ: { lines: "M10 20H50", dots: [[30, 36]] },
  ㅓ: { lines: "M38 10V50", dots: [[21, 30]] },
  ㅛ: { lines: "M10 40H50", dots: [[21, 24], [39, 24]] },
  ㅑ: { lines: "M22 10V50", dots: [[39, 21], [39, 39]] },
  ㅠ: { lines: "M10 20H50", dots: [[21, 36], [39, 36]] },
  ㅕ: { lines: "M38 10V50", dots: [[21, 21], [21, 39]] },
};
export function OldVowel({ letter, className = "size-14" }: { letter: string; className?: string }) {
  const v = VOWEL[letter];
  return (
    <svg viewBox="0 0 60 60" className={className} role="img" aria-label={letter}>
      <path d={v.lines} stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" />
      {v.dots.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={letter === "ㆍ" ? 7 : 5} fill="var(--jung)" />)}
    </svg>
  );
}

/** 해, 땅, 사람 */
export function Nature({ kind }: { kind: "天" | "地" | "人" }) {
  return (
    <svg viewBox="0 0 80 60" className="mx-auto h-14" role="img" aria-label={kind} fill="none" stroke="var(--ink-3)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {kind === "天" && <><circle cx="40" cy="30" r="13" fill="var(--sun)" stroke="none" /><path d="M40 6v5M40 49v5M16 30h5M59 30h5M23 13l4 4M53 43l4 4M57 13l-4 4M27 43l-4 4" /></>}
      {kind === "地" && <><path d="M6 36H74V52H6Z" fill="var(--soil)" stroke="none" /><path d="M6 36H74M20 36v-8M20 30c-5 0-6-4-6-6 5 0 6 3 6 6zM20 28c0-4 3-6 6-6 0 4-2 6-6 6zM58 36v-6M58 31c-4 0-5-3-5-5 4 0 5 2 5 5z" /></>}
      {kind === "人" && <><circle cx="40" cy="12" r="6" /><path d="M40 18V38M40 24L30 32M40 24L50 32M40 38L33 55M40 38L47 55" /></>}
    </svg>
  );
}
