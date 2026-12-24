/*
 * 인터넷이 끊겨도 앱이 열리게 한다.
 * - 화면(HTML)은 늘 새것을 먼저 받고, 안 되거나 오래 걸리면 저장해 둔 것을 보여 준다.
 * - /_next/static/ 파일은 내용이 바뀌면 이름도 바뀌므로 저장한 것을 바로 쓴다.
 * - /dict/ 의 사전도 이름에 내용의 지문이 있어 저장한 것을 바로 쓴다.
 * - 홈 화면에 설치한 앱은 "save" 를 보내 모든 화면을 미리 받아 둔다.
 */
const CACHE = "korean-ch";
const LIST = "/offline.json";
const WAIT = 4000;
const FILES = /\/(?:_next\/static|images|icons)\/[^"'\\\s?)<]+/g;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

const usable = (res) => res.ok && !res.redirected && res.type === "basic";

async function page(request) {
  const cache = await caches.open(CACHE);
  const { pathname } = new URL(request.url);
  const fresh = fetch(request).then((res) => {
    if (usable(res)) void cache.put(pathname, res.clone());
    return res;
  });
  const saved = await cache.match(pathname);
  // 받아 두지 않은 주소는 첫 화면으로 보낸다
  if (!saved) return fresh.catch(async () => (pathname !== "/" && (await cache.match("/")) ? Response.redirect("/") : Response.error()));
  const slow = new Promise((done) => setTimeout(() => done(saved), WAIT));
  return Promise.race([fresh.catch(() => saved), slow]);
}

async function file(request) {
  const cache = await caches.open(CACHE);
  const { pathname } = new URL(request.url);
  const saved = await cache.match(pathname);
  if (saved) return saved;
  const res = await fetch(request);
  if (usable(res) && res.status === 200) void cache.put(pathname, res.clone());
  return res;
}

self.addEventListener("fetch", (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") e.respondWith(page(request));
  else if (/^\/(_next\/static|images|icons|dict)\//.test(url.pathname)) e.respondWith(file(request));
});

/** 모든 화면과 거기에 쓰인 파일을 받는다. 끝나야 목록을 저장하므로 중간에 끊기면 다음에 이어서 받는다. */
async function saveAll() {
  const cache = await caches.open(CACHE);
  const list = await fetch(LIST, { cache: "no-store" });
  if (!usable(list)) throw new Error("no list");
  const { build, pages } = await list.clone().json();
  const before = await cache.match(LIST);
  if (before && (await before.json()).build === build) return;

  const files = new Set(["/icons/icon-192.png"]);
  const each = async (items, work) => {
    const queue = [...items];
    await Promise.all(Array.from({ length: 4 }, async () => {
      for (let x = queue.shift(); x; x = queue.shift()) await work(x);
    }));
  };
  const get = async (path, mode) => {
    const res = await fetch(path, { cache: mode });
    if (!usable(res)) throw new Error(path);
    return res;
  };
  await each(pages, async (path) => {
    const res = await get(path, "no-cache");
    for (const f of (await res.clone().text()).match(FILES) ?? []) files.add(f);
    await cache.put(path, res);
  });
  await each(files, async (path) => {
    if (path.startsWith("/_next/") && (await cache.match(path))) return;
    await cache.put(path, await get(path, "default"));
  });

  const keep = new Set([...pages, ...files, LIST]);
  for (const k of await cache.keys()) if (!keep.has(new URL(k.url).pathname)) await cache.delete(k);
  await cache.put(LIST, list);
}

let saving;
self.addEventListener("message", (e) => {
  if (e.data !== "save") return;
  saving ??= saveAll().finally(() => (saving = undefined));
  e.waitUntil(saving.then(() => e.source?.postMessage("saved"), () => e.source?.postMessage("failed")));
});
