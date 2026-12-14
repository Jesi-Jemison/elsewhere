export const ruleFields = {
  cat: "Category",
  tag: "Tag prefix",
  area: "Area",
  list: "Collection",
  status: "Visit status",
  rating: "Minimum stars",
  radius: "Radius in kilometres",
};
export const ruleLimit = 5;

export function validRules(rules) {
  return (
    Array.isArray(rules) &&
    rules.length <= ruleLimit &&
    rules.every(
      (rule) =>
        rule &&
        Object.hasOwn(ruleFields, rule.field) &&
        typeof rule.value === "string" &&
        rule.value.trim().length > 0 &&
        rule.value.length <= 150 &&
        (rule.field !== "rating" || /^[1-5]$/.test(rule.value)) &&
        (rule.field !== "radius" ||
          (Number.isFinite(Number(rule.value)) && Number(rule.value) > 0)) &&
        (rule.field !== "status" ||
          ["Visited", "Unvisited", "Planned"].includes(rule.value)),
    )
  );
}

export function renameRuleValue(search, field, old, replacement) {
  if (search.f[field] === old) search.f[field] = replacement;
  for (const rule of search.rules ?? [])
    if (rule.field === field && rule.value === old) rule.value = replacement;
}
