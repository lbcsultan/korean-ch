import { Review } from "@/components/Review";
import { Title } from "@/components/ui";
import { BLOCK_DECKS, blockId } from "@/content/blocks";
import { HANJA_DECKS, hanjaId } from "@/content/hanja";
import { LOAN_DECKS, loanId } from "@/content/loan";
import { JOIN_DECKS, NATIVE_DECKS, nativeId } from "@/content/native";
import { TECH_DECKS, TRAVEL_DECKS, themeId } from "@/content/themes";
import { ITEMS } from "@/lib/items";

export const metadata = { title: "복습 复习" };

export default function Page() {
  return (
    <div className="space-y-4">
      <Title ko="복습" zh="复习" />
      <Review
        items={[
          ...HANJA_DECKS.flatMap((d) => d.words.map((w) => ({ id: hanjaId(w), ko: w.ko, zh: w.zh, href: `/hanja/${d.id}/#${w.ko}` }))),
          ...[...JOIN_DECKS, ...NATIVE_DECKS].flatMap((d) => d.words.map((w) => ({ id: nativeId(w.ko), ko: w.ko, zh: w.zh, href: `/native/${d.id}/#${w.ko}` }))),
          ...LOAN_DECKS.flatMap((d) => d.words.map((w) => ({ id: loanId(w.ko), ko: w.ko, zh: w.zh, href: `/loan/${d.id}/#${w.ko}` }))),
          ...BLOCK_DECKS.flatMap((d) => d.words.map((w) => ({ id: blockId(w.ko), ko: w.ko, zh: w.zh, href: `/blocks/${d.id}/#${w.ko}` }))),
          ...([["travel", TRAVEL_DECKS], ["tech", TECH_DECKS]] as const).flatMap(([path, decks]) => decks.flatMap((d) => d.words.map((w) => ({ id: themeId(d.id, w.ko), ko: w.ko, zh: w.zh, href: `/${path}/${d.id}/#${w.ko}` })))),
          ...ITEMS.map(({ id, kind, lesson, ko, zh }) => ({ id, ko, zh, href: kind === "word" ? `/lesson/${lesson}/#${ko}` : `/read/${id}/` })),
        ]}
      />
    </div>
  );
}
