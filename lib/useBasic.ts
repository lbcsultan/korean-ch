import { useEffect, useState } from "react";
import { type BasicEntry, loadBasic } from "./basic";

/** 큰 사전을 받는다. 받는 동안은 null, 못 받으면 "failed" */
export function useBasic(): BasicEntry[] | "failed" | null {
  const [list, setList] = useState<BasicEntry[] | "failed" | null>(null);
  useEffect(() => {
    let on = true;
    const load = () => void loadBasic().then((x) => on && setList(x), () => on && setList("failed"));
    load();
    // 인터넷이 다시 연결되면 한 번 더 받는다
    window.addEventListener("online", load);
    return () => {
      on = false;
      window.removeEventListener("online", load);
    };
  }, []);
  return list;
}
