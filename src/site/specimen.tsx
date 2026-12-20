import type { RefObject } from "react";
import { TamperSealButton } from "@/components/tamper-seal-button";
import { Weave } from "./weave";

export type SealState = "sealed" | "peeling" | "tearing" | "armed" | "fired";

const SAYS: Record<SealState, string> = {
  sealed: "Sealed. Pull the lifted corner.",
  peeling: "Keep pulling, or it sticks back down.",
  tearing: "And it’s off.",
  armed: "Unlocked. This press counts.",
  fired: "Done. A fresh seal is on its way.",
};

/** The real button, on a sheet of security print. */
export function Specimen({ sound, state, button }: { sound: boolean; state: SealState; button: RefObject<HTMLButtonElement | null> }) {
  return (
    <div className="relative h-[330px] pt-[60px] sm:h-[380px]">
      <Weave broken={state === "tearing" || state === "armed"} className="top-[60px] h-[calc(100%-60px)]" />
      <div className="relative grid h-full place-items-center">
        <div className="relative -mt-4">
          <TamperSealButton ref={button} sound={sound} className="h-14 w-[19rem] rounded-[16px] text-[17px] sm:h-[60px] sm:w-[21.5rem] sm:rounded-[17px] sm:text-[18px]">
            Delete project
          </TamperSealButton>
          <p aria-live="polite" className="absolute inset-x-0 top-full mt-5 text-center text-[0.88rem] whitespace-nowrap text-muted">
            <span key={state} className="line-in inline-block">
              {SAYS[state]}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
