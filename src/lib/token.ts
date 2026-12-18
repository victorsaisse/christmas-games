// A random id saved on the phone. Survives refreshes, sleep and wifi drops.
export function getToken(): string {
  const KEY = "christmas-games-token";
  let t = localStorage.getItem(KEY);
  if (!t) {
    t = crypto.randomUUID();
    localStorage.setItem(KEY, t);
  }
  return t;
}
