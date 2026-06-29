import { SplitText } from "gsap/SplitText";
import gsap from "gsap";
import { smoother } from "../Navbar";

export function initialFX() {
  document.body.style.overflowY = "auto";
  smoother.paused(false);
  document.getElementsByTagName("main")[0].classList.add("main-active");
  gsap.to("body", {
    backgroundColor: "#0a0e17",
    duration: 0.5,
    delay: 1,
  });

  var landingText = new SplitText(
    [".landing-info h3", ".landing-intro h2", ".landing-intro h1"],
    {
      type: "chars,lines",
      linesClass: "split-line",
    }
  );
  gsap.fromTo(
    landingText.chars,
    { opacity: 0, y: 80, filter: "blur(5px)" },
    {
      opacity: 1,
      duration: 1.2,
      filter: "blur(0px)",
      ease: "power3.inOut",
      y: 0,
      stagger: 0.025,
      delay: 0.3,
    }
  );

  let TextProps = { type: "chars,lines", linesClass: "split-h2" };

  gsap.fromTo(
    ".landing-info-h2",
    { opacity: 0, y: 30 },
    {
      opacity: 1,
      duration: 1.2,
      ease: "power1.inOut",
      y: 0,
      delay: 0.8,
    }
  );
  gsap.fromTo(
    [".header", ".icons-section", ".nav-fade"],
    { opacity: 0 },
    {
      opacity: 1,
      duration: 1.2,
      ease: "power1.inOut",
      delay: 0.1,
    }
  );

  var landingText4 = new SplitText(".landing-h2-1", TextProps);
  var landingText5 = new SplitText(".landing-h2-2", TextProps);

  LoopText(landingText4, landingText5);
}

// Cleanly cycles two stacked words: the active word slides up and fades out
// while the next slides in from below, strictly concurrently, so one word is
// always on screen — there is never an empty gap. The pause between swaps is a
// real timeline gap ("+=hold"), during which the visible word simply stays put.
function LoopText(TextA: SplitText, TextB: SplitText) {
  const hold = 1.4; // seconds a word stays fully visible before swapping
  const dur = 0.7; // crossfade duration
  const ease = "power3.inOut";
  const stagger = 0.04;

  gsap.set(TextA.chars, { yPercent: 0, opacity: 1 });
  gsap.set(TextB.chars, { yPercent: 110, opacity: 0 });

  const crossfade = (
    tl: gsap.core.Timeline,
    out: SplitText,
    incoming: SplitText
  ) => {
    // Start the swap `hold` seconds after the previous step ends.
    tl.to(
      out.chars,
      { yPercent: -110, opacity: 0, duration: dur, ease, stagger },
      `+=${hold}`
    ).fromTo(
      incoming.chars,
      { yPercent: 110, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: dur, ease, stagger },
      "<" // exactly concurrent with the outgoing word
    );
  };

  const tl = gsap.timeline({ repeat: -1 });
  crossfade(tl, TextA, TextB);
  crossfade(tl, TextB, TextA);
}
