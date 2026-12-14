import { blank, validate } from "./atlas.js";

export const accountSettings = "https://hyper.jesicat.online/settings";
const endpoint = "https://hyper.jesicat.online/api/workspace?elsewhere=1";
export const isAccountSite = (hostname) =>
  hostname === "elsewhere.jesicat.online";

async function workspace(body) {
  const response = await fetch(endpoint, {
    ...(body ? { method: "POST", body: JSON.stringify(body) } : {}),
    credentials: "include",
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status === 401 && !body) return null;
  const value = await response.json().catch(() => null);
  if (!response.ok || !value)
    throw Error(value?.error || "Jesicat Account is temporarily unavailable.");
  return value;
}

export async function openAccountAtlas() {
  const account = await workspace();
  if (!account) return null;
  if (account.mode !== "account" || typeof account.userId !== "string")
    throw Error("Jesicat Account is temporarily unavailable.");

  let revision = account.revision;
  return {
    account: true,
    data: account.data === null ? blank() : validate(account.data),
    async save(data) {
      const saved = await workspace({ userId: account.userId, revision, data });
      revision = saved.revision;
    },
  };
}
