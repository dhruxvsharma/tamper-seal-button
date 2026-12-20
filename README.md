# Tamper Seal Button

**A React button for dangerous actions, sealed under a tamper-evident label you peel off to unlock.**

[Live demo and playground](https://tamper-seal-button.vercel.app) · [Install](#use-it-in-your-project) · [Props](#props)

[![Tamper Seal Button: a silver security label half peeled off a black button, its back printed VOID](https://tamper-seal-button.vercel.app/og.png?v=2)](https://tamper-seal-button.vercel.app)

A dark action button sealed under a tamper-evident security label, like the ones on server racks, meter boxes and warranty screws. The button does nothing until you grab the dog-eared corner and peel the label away. Its adhesive side reads VOID as it lifts, and past the tear point it rips free and the button comes alive. Click it and a fresh seal, with the next serial number, is pressed back on.

Built with React, [Motion](https://motion.dev) and Tailwind CSS. The seal is drawn in SVG and follows the button's size.

## Run the demo

```bash
pnpm install
pnpm dev
```

The share image and the app icons are drawn with the real button: open `/og.html` (or `/og.html?icon`) and see `src/og.tsx`.

## Use it in your project

### With the shadcn CLI

```bash
npx shadcn@latest add https://tamper-seal-button.vercel.app/r/tamper-seal-button.json
```

This adds `components/tamper-seal-button.tsx` and installs `motion`, `clsx` and `tailwind-merge`.

### By hand

The component is one file: [`src/components/tamper-seal-button.tsx`](src/components/tamper-seal-button.tsx). Copy it into your project and install its dependencies:

```bash
pnpm add motion clsx tailwind-merge
```

It needs React 19 and Tailwind CSS v4. It imports `cn` from `@/lib/utils`, the usual shadcn/ui helper:

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

The focus ring uses the shadcn/ui `ring` and `background` theme colours. If your project doesn't define them, see [`src/index.css`](src/index.css).

```tsx
import { TamperSealButton } from "@/components/tamper-seal-button";

export function DeleteProject() {
  return (
    <TamperSealButton
      sealLabel="Peel to unlock"
      onSealBreak={() => console.log("seal broken")}
      onClick={() => deleteProject()}
    >
      Delete project
    </TamperSealButton>
  );
}
```

## Props

Any other `<button>` attributes are passed through to the button.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | `"Delete project"` | The action label, revealed once the seal is broken. |
| `sealLabel` | `string` | `"Peel to unlock"` | Text printed on the seal. Also read out to screen readers while sealed. |
| `serial` | `number` | `4213` | Serial number on the first seal. Every fresh seal counts up by one. |
| `tearThreshold` | `number` | `0.4` | Share of the seal (0-1) that must be lifted on release for it to tear free. Lifting past 75% (or past the threshold, if higher) always tears. |
| `resealAfter` | `number` | `1600` | Milliseconds after a click before a fresh seal goes back on. `0` leaves it unsealed. |
| `onSealBreak` | `() => void` | - | Fired the moment the seal tears free. |
| `sound` | `boolean` | `false` | Play synthesized sounds (Web Audio, no files): the adhesive crackling as you peel, the rip, the bin's lid, and a fresh seal being pressed back on. |
| `onClick` | `React.MouseEventHandler` | - | Fired only once the seal is broken. Clicks on a sealed button never reach it. |
| `className` | `string` | - | Extra classes for the button. Height classes such as `h-10` or `h-14` keep the seal in proportion. |

## Good to know

- Only the dog-eared corner is a handle. Hovering the seal lifts it a little, and a plain click tugs it to show where to grab.
- Let go before the tear point and the label slaps back down. Past it, the seal rips off and flies away.
- **Keyboard:** focusing the button lifts the corner, <kbd>Enter</kbd> or <kbd>Space</kbd> peels the seal, and pressing again fires the action. <kbd>Escape</kbd> cancels a peel in progress.
- **Touch:** touch screens have no hover, so the corner tugs once when the button first scrolls into view. Peeling gives light haptic ticks where the browser supports them.
- **Sound:** off by default. With `sound` on, the adhesive crackles louder the harder you pull, and every sound is timed to the motion it belongs to. The demo page has a toggle that remembers your choice.
- **Reduced motion:** the seal fades away and back instead of peeling, and the decorative effects are left out.
- Works in light and dark mode, using Tailwind's `dark:` variant.
- The flap may hang past the button's edge while you peel, so leave a little room around it.

## Credits

The padlock and dustbin icons are `lock-close` and `delete-dustbin-01` from the free [Pikaicons](https://pikaicons.com) set (MIT), inlined in the component.

TamperSealButton is also proposed for [Evil Buttons](https://www.evilbuttons.com) in [shadcn-labs/evil-buttons#52](https://github.com/shadcn-labs/evil-buttons/pull/52).

## Author

Designed and built by **Dhruv Sharma**, a designer learning design engineering. Find me on [X](https://x.com/dhruxvsharma), [LinkedIn](https://www.linkedin.com/in/dhruxvsharma/) and [GitHub](https://github.com/dhruxvsharma).

If you use it, a star on the repo helps other people find it.

More things I've made:

- [Bubble Wrap Button](https://bubble-wrap-button.vercel.app): pop a few bubbles before it will press.
- [Safety Match](https://safety-match.vercel.app): strike it along the box to light it.
- [Notchbar](https://notchbar-kappa.vercel.app): the navbar at the top of the demo.

## License

[MIT](LICENSE)
