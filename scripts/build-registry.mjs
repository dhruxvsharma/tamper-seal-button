// Writes the shadcn registry item for the component, so it installs with:
//   npx shadcn@latest add https://tamper-seal-button.vercel.app/r/tamper-seal-button.json
// Runs before every build, so the published file always matches the source.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const source = readFileSync(new URL("../src/components/tamper-seal-button.tsx", import.meta.url), "utf8").replace(/\r\n/g, "\n");

const item = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "tamper-seal-button",
  type: "registry:ui",
  title: "Tamper Seal Button",
  description:
    "A button for dangerous actions, sealed under a tamper-evident security label. Peel the corner to unlock it; past the tear point the seal rips free, and a fresh seal goes back on after a click.",
  author: "Dhruv Sharma <https://github.com/dhruxvsharma>",
  dependencies: ["motion", "clsx", "tailwind-merge"],
  registryDependencies: ["utils"],
  files: [
    {
      path: "components/tamper-seal-button.tsx",
      type: "registry:ui",
      content: source,
    },
  ],
  docs: "Demo, props and playground: https://tamper-seal-button.vercel.app",
  categories: ["button", "animation"],
};

mkdirSync(new URL("../public/r/", import.meta.url), { recursive: true });
writeFileSync(new URL("../public/r/tamper-seal-button.json", import.meta.url), JSON.stringify(item, null, 2) + "\n");
console.log("registry: public/r/tamper-seal-button.json");
