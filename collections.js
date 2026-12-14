import { renameRuleValue } from "./smart-collections.js";
export const colours = {
  Slate: "#73849b",
  Teal: "#42958d",
  Violet: "#8d76bd",
  Green: "#698b5c",
  Gold: "#aa803c",
  Rose: "#b36186",
};
export const icons = {
  Bookmark: "◇",
  Walk: "↟",
  Food: "♨",
  Culture: "♫",
  Nature: "❋",
  Travel: "✧",
  Map: "⌖",
};
const own = (object, key) => Object.hasOwn(object, key);

export function collectionDetails(atlas, name) {
  return (
    atlas.collectionMeta?.find((item) => item.name === name) ?? {
      name,
      description: "",
      colour: "Slate",
      icon: "Bookmark",
      favourite: false,
    }
  );
}

export function validCollectionDetails(entries, names) {
  return (
    Array.isArray(entries) &&
    new Set(entries.map((entry) => entry?.name)).size === entries.length &&
    entries.every(
      (entry) =>
        entry &&
        names.includes(entry.name) &&
        typeof entry.description === "string" &&
        entry.description.length <= 280 &&
        own(colours, entry.colour) &&
        own(icons, entry.icon) &&
        typeof entry.favourite === "boolean",
    )
  );
}

export function setCollection(atlas, old, details) {
  if (old !== details.name && atlas.lists.includes(details.name))
    throw Error("That collection name already exists.");
  const position = atlas.lists.indexOf(old);
  if (position < 0) atlas.lists.push(details.name);
  else atlas.lists[position] = details.name;
  atlas.collectionMeta = [
    ...(atlas.collectionMeta ?? []).filter((entry) => entry.name !== old),
    details,
  ];
  if (old && old !== details.name) {
    for (const { u } of atlas.items)
      u.lists = u.lists.map((name) => (name === old ? details.name : name));
    for (const saved of atlas.smart)
      renameRuleValue(saved, "list", old, details.name);
  }
}

export function moveCollection(atlas, name, offset) {
  const position = atlas.lists.indexOf(name);
  const target = position + offset;
  if (position < 0 || target < 0 || target >= atlas.lists.length) return;
  [atlas.lists[position], atlas.lists[target]] = [
    atlas.lists[target],
    atlas.lists[position],
  ];
}

export function collectionExport(atlas, name) {
  const items = atlas.items
    .filter(({ u }) => u.lists.includes(name))
    .map((item) => ({
      ...item,
      u: { ...item.u, lists: [name] },
    }));
  return {
    format: "elsewhere-collection-v1",
    data: {
      version: 1,
      items,
      cats: [
        ...new Set(
          items
            .flatMap(({ u }) => [u.cat, ...(u.categories ?? [])])
            .filter(Boolean),
        ),
      ],
      lists: [name],
      collectionMeta: [collectionDetails(atlas, name)],
      smart: [],
      audit: [],
    },
  };
}
