import { useEffect } from "react";
import { createPortal } from "react-dom";
import { MdClose, MdArrowOutward, MdArrowForward } from "react-icons/md";
import { FiGithub } from "react-icons/fi";
import type { CaseStudy as CaseStudyData, CaseStudyBlock } from "../data/caseStudies";
import { smoother } from "./Navbar";
import "./styles/CaseStudy.css";

// Pre-number the section headings and flag the first paragraph (for the drop cap).
type RenderBlock = CaseStudyBlock & { _num?: number; _lead?: boolean };

function prepare(blocks: CaseStudyBlock[]): RenderBlock[] {
  let section = 0;
  let firstParaSeen = false;
  return blocks.map((b) => {
    if (b.type === "h2") return { ...b, _num: ++section };
    if (b.type === "p" && !firstParaSeen) {
      firstParaSeen = true;
      return { ...b, _lead: true };
    }
    return b;
  });
}

const Block = ({ block }: { block: RenderBlock }) => {
  switch (block.type) {
    case "h2":
      return (
        <h3 className="cs-h2">
          <span className="cs-h2-num">
            {String(block._num).padStart(2, "0")}
          </span>
          <span className="cs-h2-text">{block.text}</span>
        </h3>
      );
    case "p":
      return <p className={`cs-p${block._lead ? " cs-p-lead" : ""}`}>{block.text}</p>;
    case "note":
      return (
        <aside className="cs-note">
          <span className="cs-note-label">Gotcha</span>
          <p>{block.text}</p>
        </aside>
      );
    case "list":
      return (
        <ul className="cs-list">
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    case "code":
      return (
        <figure className="cs-code">
          <figcaption className="cs-code-bar">
            <span className="cs-code-dots" aria-hidden="true">
              <i /><i /><i />
            </span>
            {block.lang && <span className="cs-code-lang">{block.lang}</span>}
          </figcaption>
          <pre>
            <code>{block.code}</code>
          </pre>
        </figure>
      );
    default:
      return null;
  }
};

interface Props {
  data: CaseStudyData;
  onClose: () => void;
}

const CaseStudy = ({ data, onClose }: Props) => {
  useEffect(() => {
    smoother?.paused(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      smoother?.paused(false);
    };
  }, [onClose]);

  const blocks = prepare(data.blocks);

  return createPortal(
    <div
      className="cs-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={data.title}
    >
      <article className="cs-panel" onClick={(e) => e.stopPropagation()}>
        <button
          className="cs-close"
          onClick={onClose}
          aria-label="Close case study"
          data-cursor="disable"
        >
          <MdClose />
        </button>

        <header className="cs-hero">
          <div className="cs-hero-rule" />
          <p className="cs-eyebrow">
            <span className="cs-eyebrow-dot" /> Case Study — Creative WebGL
          </p>

          <h2 className="cs-title">{data.title}</h2>
          <p className="cs-standfirst">{data.subtitle}</p>

          <ul className="cs-stack" aria-label="Tech stack">
            {data.tech.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>

          <div className="cs-actions">
            {data.live && (
              <a
                className="cs-btn-primary"
                href={data.live}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="disable"
              >
                View live project
                <MdArrowForward className="cs-btn-arrow" />
              </a>
            )}
            {data.repo && (
              <a
                className="cs-btn-link"
                href={data.repo}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="disable"
              >
                <FiGithub /> Source code <MdArrowOutward />
              </a>
            )}
          </div>
        </header>

        <div className="cs-body">
          <div className="cs-prose">
            {blocks.map((block, i) => (
              <Block block={block} key={i} />
            ))}

            {data.live && (
              <a
                className="cs-btn-primary cs-body-cta"
                href={data.live}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="disable"
              >
                Experience it live
                <MdArrowForward className="cs-btn-arrow" />
              </a>
            )}
          </div>
        </div>
      </article>
    </div>,
    document.body
  );
};

export default CaseStudy;
