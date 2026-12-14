import { strFromU8, unzipSync } from "fflate";
import { readFile } from "./atlas.js";

const archiveLimit = 20_000_000;
export function readKmz(bytes) {
  if (bytes.length > archiveLimit) throw Error("Use a KMZ file under 20 MB.");
  let count = 0;
  let total = 0;
  const extracted = unzipSync(bytes, {
    filter(file) {
      if (!/\.kml$/i.test(file.name)) return false;
      count++;
      total += file.originalSize;
      if (count > 8 || total > archiveLimit)
        throw Error("Use up to eight KML files totalling under 20 MB.");
      return true;
    },
  });
  const files = Object.values(extracted);
  if (!files.length) throw Error("This KMZ contains no KML files.");
  return {
    rows: files.flatMap((entry) => readFile(strFromU8(entry)).rows ?? []),
  };
}

export async function readImport(file) {
  if (/\.kmz$/i.test(file.name))
    return readKmz(new Uint8Array(await file.arrayBuffer()));
  return readFile(await file.text());
}
