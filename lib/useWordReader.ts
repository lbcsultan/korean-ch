"use client";

import { useEffect, useRef, useState } from "react";
import { speak, stop as stopSound } from "./speech";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const ROUNDS = 3;

export interface Reading {
  word: string;
  /** 느리게 읽는 중인 글자(또는 조각) 위치. 단어 전체를 빠르게 읽을 때는 "all" */
  at: number | "all";
  round: number;
}

/** 단어를 글자별로(조각을 주면 조각별로) 느리게 읽고, 이어서 단어 전체를 빠르게 읽기를 되풀이한다 */
export function useWordReader() {
  const [reading, setReading] = useState<Reading | null>(null);
  const run = useRef(0);

  useEffect(
    () => () => {
      run.current++;
      stopSound();
    },
    [],
  );

  function stop() {
    run.current++;
    stopSound();
    setReading(null);
  }

  async function play(word: string, chunks: string[] = [...word], rounds = ROUNDS, fast = 1.2) {
    stop();
    const id = run.current;
    for (let round = 1; round <= rounds; round++) {
      for (let at = 0; at < chunks.length; at++) {
        setReading({ word, at, round });
        await speak(chunks[at], 0.7);
        if (id !== run.current) return;
        await wait(200);
        if (id !== run.current) return;
      }
      setReading({ word, at: "all", round });
      await speak(word, fast);
      if (id !== run.current) return;
      await wait(700);
      if (id !== run.current) return;
    }
    setReading(null);
  }

  return { reading, play, stop };
}
