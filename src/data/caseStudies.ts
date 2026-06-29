// Structured case-study content rendered by the CaseStudy modal.

export type CaseStudyBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "code"; lang?: string; code: string }
  | { type: "note"; text: string }
  | { type: "list"; items: string[] };

export interface CaseStudy {
  id: string;
  title: string;
  subtitle: string;
  tech: string[];
  live?: string;
  repo?: string;
  blocks: CaseStudyBlock[];
}

export const cocaColaCaseStudy: CaseStudy = {
  id: "coca-cola",
  title: "Building a Coca-Cola Brand Experience with React Three Fiber & GSAP",
  subtitle:
    "How I turned a single 3D soda can into a scroll-driven story — a drag-to-spin can that morphs into a Pepsi, masked text reveals, and a photo that assembles itself from thousands of projected fragments.",
  tech: ["React", "Three.js", "react-three-fiber", "GSAP", "WebGL", "Performance"],
  live: "https://coca-cola-gold-tau.vercel.app/",
  repo: "https://github.com/sidharthpandita1/COCA-COLA",
  blocks: [
    {
      type: "p",
      text: "You know that moment in a good drinks commercial where the can floats, spins, catches the light, and the whole world bends around it? I wanted that — but in the browser, in real time, and reacting to you.",
    },
    {
      type: "p",
      text: "So I built a Coca-Cola landing page where one 3D can carries an entire narrative: it flies in from the dark, drifts across the screen as you scroll, lets you grab and spin it with your cursor, and — if you spin it hard enough — flips into a Pepsi can while the entire page changes its colors and logo to match. At the very end, a photo of me reassembles itself out of thousands of tiny projected 3D plates.",
    },
    { type: "p", text: "Looks like a lot, huh? Let's walk through how it's built." },

    { type: "h2", text: "One canvas, one story" },
    {
      type: "p",
      text: "The first decision shaped everything: instead of separate scenes per section, the whole story runs on one persistent WebGL canvas that's position: sticky inside a very tall (500vh) scroll container. As you scroll, the canvas stays pinned while DOM text overlays choreograph in and out, and the 3D can responds to the scroll position.",
    },
    {
      type: "p",
      text: 'The trick is to read scroll progress directly in the render loop and turn it into normalized "phase" values:',
    },
    {
      type: "code",
      lang: "ts",
      code: `const phase2 = clamp01((scrollY - vh * 0.8) / vh)   // can drifts right → left
const phase3 = clamp01((scrollY - vh * 2.2) / vh)   // can flies out, text takes over`,
    },
    {
      type: "p",
      text: "GSAP + ScrollTrigger handle the DOM text timelines; the 3D reads scroll on its own. Two systems, synchronized — but each doing what it's best at.",
    },

    { type: "h2", text: "Making the can spin around its own axis" },
    {
      type: "p",
      text: 'Here\'s a subtle one that drove me up the wall. The can is tilted (~11° for that "ad shot" look) and also spins continuously. My first attempt:',
    },
    {
      type: "code",
      lang: "ts",
      code: `group.rotation.set(TILT_X, spinY, TILT_Z)  // ❌ wobbles!`,
    },
    {
      type: "p",
      text: "This wobbles, because the Y-spin happens around the world axis, not the can's tilted one. The fix is to separate the two rotations into nested groups:",
    },
    {
      type: "code",
      lang: "tsx",
      code: `<group ref={outer}>          {/* position + tilt live here */}
  <group ref={inner}>        {/* only the Y-spin lives here */}
    <primitive object={can} />
  </group>
</group>`,
    },
    {
      type: "p",
      text: "Now the can leans, and then spins around its own vertical axis. Clean.",
    },

    { type: "h2", text: "Turning Coke into Pepsi (without breaking the render)" },
    {
      type: "p",
      text: "The fun feature: flick the can fast enough and it cross-fades into a Pepsi can. Both GLB models live in the scene at once; a hard spin flips which one is visible and fades their material opacity.",
    },
    {
      type: "note",
      text: "Don't be scared of the opacity part — there's one gotcha. Setting transparent: true permanently broke Three.js's depth sorting on the multi-mesh can (the body rendered through itself). The fix is to only go transparent during the fade:",
    },
    {
      type: "code",
      lang: "ts",
      code: `function setOpacity(scene, o) {
  const opaque = o > 0.99
  scene.traverse((m) => {
    if (!m.isMesh) return
    m.material.opacity     = opaque ? 1 : o
    m.material.transparent = !opaque
    m.material.depthWrite  = opaque   // restore proper sorting at rest
  })
}`,
    },
    {
      type: "p",
      text: "The same spin also fires a canSwap event, which the page listens to so it can cross-fade the background logo (Coca-Cola script ⇄ Pepsi globe) and shift the palette from warm stone to cool blue. The whole environment commits to the switch.",
    },

    { type: "h2", text: "Entrances and exits that mirror each other" },
    {
      type: "p",
      text: "The can rockets in from depth while spinning fast, then settles. When it leaves (act three), it does the exact reverse: spins up, recedes into the dark, and dissolves. Designing the exit as a mathematical mirror of the intro is a tiny detail, but it's the kind of symmetry that makes a sequence feel intentional rather than assembled.",
    },

    { type: "h2", text: "Typography that performs" },
    {
      type: "p",
      text: "Every headline reveals per-word, from behind clip-masks, with staggered easing — and exits the same way when you scroll past:",
    },
    {
      type: "code",
      lang: "ts",
      code: `tl.from('.title .word', {
  yPercent: 120, rotation: 5, opacity: 0,
  transformOrigin: '0% 100%',
  ease: 'power4.out', stagger: 0.085,
})`,
    },
    {
      type: "p",
      text: 'Words rise out of solid edges instead of just fading — the small thing that reads as "designed."',
    },

    { type: "h2", text: "A finale made of light" },
    {
      type: "p",
      text: 'The credits section is my favorite. A photo reassembles itself from ~1,800 instanced 3D plates, each carrying a projected slice of the image, flying in along individual curves. It\'s a faithful re-implementation of Codrops\' own "Playing with Texture Projection" demo — which I studied line by line and rebuilt as a react-three-fiber component (Poisson-disc points, sine-filtered ragged edges, Catmull-Rom curves, projection baked at the assembled position, turbulence, and cursor displacement).',
    },
    {
      type: "p",
      text: "Reading the source instead of just importing it is what made it portable to a totally different framework.",
    },

    { type: "h2", text: "Performance is a feature, not an afterthought" },
    { type: "p", text: "A 3D page is easy to make slow. I treated optimization as part of the build:" },
    {
      type: "list",
      items: [
        "Draco compression shrank the main can from 808 KB → 177 KB (−78%).",
        'Render-on-demand — every canvas pauses (frameloop="never") the instant it scrolls off-screen, so the hero scene (model + bubbles + Bloom) and the 1,800-instance finale never waste GPU when unseen.',
        "Lazy mounting — the heavy credits section (a second WebGL context) isn't created until you scroll near it.",
        "Vendor code-splitting so Three.js is cached separately from app code.",
      ],
    },
    {
      type: "p",
      text: "Small disciplines, but together they're the difference between a demo and something shippable.",
    },

    { type: "h2", text: "Final words" },
    {
      type: "p",
      text: "This project was really three projects wearing a trench coat: a 3D scene, a motion-design piece, and a performance exercise. The biggest lesson? Performance is design. The choices that let an ambitious WebGL concept actually run smoothly — compressing geometry, pausing idle canvases — matter just as much as the choreography itself.",
    },
    {
      type: "p",
      text: "If you're getting into creative WebGL, my advice: don't just wire libraries together. Open the source, understand the math, and you'll be able to bend any effect to your own story.",
    },

    { type: "h2", text: "References & resources" },
    {
      type: "list",
      items: [
        "Three.js · react-three-fiber · drei",
        "GSAP + ScrollTrigger",
        "three-projected-material by Marco Fugaro",
        '"Playing with Texture Projection in Three.js" — Codrops',
      ],
    },
  ],
};
