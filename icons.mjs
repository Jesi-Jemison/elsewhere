import { writeFileSync } from "node:fs";
const paths = [
  "M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1",
  "M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15M15 6v15",
  "M3 4h18v16H3zM3 17l6-7 5 6 3-3 4 5M16 8h1",
  "M3 4h18v16H3zM3 9h18M3 14h18M9 9v11",
  "M3 6h18v15H3zM7 3v6M17 3v6M3 12h18M8 16h2",
  "M3 5h7l3 3h8v12H3zM3 11h18",
  "M3 11L21 3l-8 18-2-8z",
  "M3 20h18M5 16V9M12 16V3M19 16v-5",
  "M12 22Q-4 6 12 2q16 4 0 20zM10 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  "M5 9V4h14v5M12 6v12M7 13l5 5 5-5M3 17v4h18v-4",
  "M12 1l2 8 8 3-8 2-2 9-2-9-8-2 8-3zM12 4a8 8 0 1 0 .01 0",
];
paths.forEach((p, i) =>
  writeFileSync(
    "public/" + (i === 10 ? "rose" : "i" + i) + ".svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="' +
      p +
      '" stroke="#08645c" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ),
);
