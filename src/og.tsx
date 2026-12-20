// The link preview card, drawn with the real button, and the app icon. Not part of the site.
// Open /og.html at 1200x630, pull the seal's corner, and screenshot it into public/og.png.
// Open /og.html?icon for the logo at 512x512 (?icon=square for the one without rounded corners).
import { createRoot } from "react-dom/client";
import { TamperSealButton } from "@/components/tamper-seal-button";
import { Engraving } from "@/site/engraving";
import { Mark } from "@/site/mark";
import { FACE } from "@/site/shared";
import "./index.css";

function Card() {
  return (
    <div className="relative h-[630px] w-[1200px] overflow-hidden bg-background">
      <div className="absolute inset-x-0 top-0 h-[400px]">
        <Engraving at={0.45} />
      </div>
      <div className="absolute inset-x-0 top-[112px] grid place-items-center">
        <TamperSealButton className="h-[128px] w-[700px] rounded-[35px] text-[34px]">Delete project</TamperSealButton>
      </div>
      <h1 className="absolute bottom-[132px] left-[46px] text-[132px] leading-none font-semibold tracking-[-0.06em] whitespace-nowrap">Tamper Seal Button</h1>
      <div className="absolute inset-x-[54px] bottom-[44px] flex items-center justify-between text-[27px] tracking-[-0.015em]">
        <div className="flex items-center gap-4">
          <img src={FACE} alt="" className="size-[58px] rounded-full" />
          <span className="font-medium">Dhruv Sharma</span>
          <span className="text-muted">@dhruxvsharma</span>
        </div>
        <span className="text-muted">A React button you have to peel</span>
      </div>
    </div>
  );
}

const icon = new URLSearchParams(location.search).get("icon");
document.documentElement.classList.add("dark");
if (icon !== null) document.documentElement.style.background = document.body.style.background = "transparent";
createRoot(document.getElementById("root")!).render(icon !== null ? <Mark square={icon === "square"} className="block size-[512px]" /> : <Card />);
