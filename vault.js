import { get, set } from "idb-keyval";
import { blank, validate } from "./atlas.js";
const enc = new TextEncoder(),
  rand = (n) => crypto.getRandomValues(new Uint8Array(n));
export async function unlock(name, password, create) {
  const id = "elsewhere:" + name,
    record = await get(id);
  if ((create && record) || (!create && !record))
    throw Error(
      create ? "Name already used" : "Atlas not found on this device",
    );
  const salt = record?.salt || rand(16),
    key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
      await crypto.subtle.importKey(
        "raw",
        enc.encode(password),
        "PBKDF2",
        false,
        ["deriveKey"],
      ),
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  let data = record
    ? validate(
        JSON.parse(
          new TextDecoder().decode(
            await crypto.subtle.decrypt(
              { name: "AES-GCM", iv: record.iv },
              key,
              record.body,
            ),
          ),
        ),
      )
    : blank();
  let revision = record?.revision;
  async function save(d) {
    let iv = rand(12),
      body = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        enc.encode(JSON.stringify(d)),
      );
    await navigator.locks.request(id, async () => {
      if ((await get(id))?.revision !== revision)
        throw Error("Another tab changed this atlas. Reload before editing.");
      let next = crypto.randomUUID();
      await set(id, { iv, salt, body, revision: next });
      revision = next;
    });
  }
  if (create) await save(data);
  return { data, save };
}
