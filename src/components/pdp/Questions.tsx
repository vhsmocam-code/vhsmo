"use client";

import { useState } from "react";
import { pdpFaq } from "@/lib/pdp-faq";
import { Row } from "./Row";
import s from "./pdp.module.css";

const FIRST = 6;

/** Buying questions first; the rest one tap away. All of them are in the page for search engines. */
export function Questions() {
  const [all, setAll] = useState(false);
  return (
    <section id="faq" aria-labelledby="faq-title" className={`paper scroll-mt-8 py-14 sm:py-20 ${s.light}`}>
      <div className="shell grid gap-x-12 gap-y-9 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="faq-title" className="display text-[clamp(2.9rem,7.6vw,6.6rem)] leading-[0.9]">
            Before
            <br />
            you <span className="font-marker inline-block -rotate-3 font-normal">buy.</span>
          </h2>
          <p className="mt-6 max-w-[22rem] text-[1.0625rem] leading-relaxed">
            Something else? Message{" "}
            <a href="https://instagram.com/vhsmo.cam_" target="_blank" rel="noreferrer" className="inline-block bg-kodak px-1.5 font-bold">@vhsmo.cam_</a>{" "}
            or write to{" "}
            <a href="mailto:team@vhsmo.com" className="inline-block bg-kodak px-1.5 font-bold">team@vhsmo.com</a>
          </p>
        </div>
        <div className="lg:col-span-7">
          <div className="border-b border-darkroom/20">
            {pdpFaq.map((f, i) => (
              <div key={f.q} hidden={i >= FIRST && !all}>
                <Row title={f.q} className="py-5 text-lg leading-snug sm:text-xl">{f.a}</Row>
              </div>
            ))}
          </div>
          {!all && (
            <button type="button" onClick={() => setAll(true)} className="mt-6 min-h-12 rounded-full bg-darkroom px-7 font-bold text-overexpose transition-colors hover:bg-darkroom-deep">
              Show all {pdpFaq.length} questions
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
