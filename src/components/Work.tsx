import { useState, useCallback } from "react";
import "./styles/Work.css";
import WorkImage from "./WorkImage";
import CaseStudy from "./CaseStudy";
import { cocaColaCaseStudy, type CaseStudy as CaseStudyData } from "../data/caseStudies";
import { MdArrowBack, MdArrowForward, MdArrowOutward, MdMenuBook } from "react-icons/md";

interface Project {
  title: string;
  category: string;
  tools: string;
  image?: string;
  cover?: "coca-cola";
  link?: string;
  caseStudy?: CaseStudyData;
}

const projects: Project[] = [
  {
    title: "Coca-Cola — 3D Brand Experience",
    category: "Scroll-driven WebGL story · React, Three.js, GSAP",
    tools:
      "A drag-to-spin can that morphs into Pepsi, masked per-word text reveals, and a finale that rebuilds a photo from ~1,800 projected 3D plates — Draco-compressed and render-on-demand.",
    cover: "coca-cola",
    caseStudy: cocaColaCaseStudy,
    link: cocaColaCaseStudy.live,
  },
  {
    title: "Interactive Chatbot",
    category: "Real-time assistant · React, OpenAI API",
    tools:
      "Toggleable chat UI, OpenAI-powered responses, seamless frontend integration",
    image: "/images/javascript.webp",
    link: "https://github.com/sidharthpandita1",
  },
];

const CocaColaCover = ({ onOpen }: { onOpen: () => void }) => (
  <button
    className="cc-cover"
    onClick={onOpen}
    data-cursor="disable"
    aria-label="Open the Coca-Cola case study"
  >
    <div className="cc-cover-glow" />
    <div className="cc-cover-bubbles" aria-hidden="true">
      {[...Array(10)].map((_, i) => (
        <span key={i} className={`cc-bub cc-bub-${i + 1}`} />
      ))}
    </div>

    <div className="cc-can">
      <span className="cc-can-lid" />
      <span className="cc-can-body">
        <span className="cc-can-stripe" />
        <span className="cc-can-logo">Coca-Cola</span>
      </span>
      <span className="cc-can-shine" />
    </div>

    <div className="cc-cover-foot">
      <span className="cc-cover-badge">Case Study</span>
      <span className="cc-cover-cta">
        Read case study <MdArrowOutward />
      </span>
    </div>
  </button>
);

const Work = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [activeCase, setActiveCase] = useState<CaseStudyData | null>(null);

  const goToSlide = useCallback(
    (index: number) => {
      if (isAnimating) return;
      setIsAnimating(true);
      setCurrentIndex(index);
      setTimeout(() => setIsAnimating(false), 500);
    },
    [isAnimating]
  );

  const goToPrev = useCallback(() => {
    const newIndex =
      currentIndex === 0 ? projects.length - 1 : currentIndex - 1;
    goToSlide(newIndex);
  }, [currentIndex, goToSlide]);

  const goToNext = useCallback(() => {
    const newIndex =
      currentIndex === projects.length - 1 ? 0 : currentIndex + 1;
    goToSlide(newIndex);
  }, [currentIndex, goToSlide]);

  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <h2>
          My <span>Work</span>
        </h2>

        <div className="carousel-wrapper">
          {/* Navigation Arrows */}
          <button
            className="carousel-arrow carousel-arrow-left"
            onClick={goToPrev}
            aria-label="Previous project"
            data-cursor="disable"
          >
            <MdArrowBack />
          </button>
          <button
            className="carousel-arrow carousel-arrow-right"
            onClick={goToNext}
            aria-label="Next project"
            data-cursor="disable"
          >
            <MdArrowForward />
          </button>

          {/* Slides */}
          <div className="carousel-track-container">
            <div
              className="carousel-track"
              style={{
                transform: `translateX(-${currentIndex * 100}%)`,
              }}
            >
              {projects.map((project, index) => (
                <div className="carousel-slide" key={index}>
                  <div className="carousel-content">
                    <div className="carousel-info">
                      <div className="carousel-number">
                        <h3>0{index + 1}</h3>
                      </div>
                      <div className="carousel-details">
                        <h4>{project.title}</h4>
                        <p className="carousel-category">{project.category}</p>
                        <div className="carousel-tools">
                          <span className="tools-label">Tools & Features</span>
                          <p>{project.tools}</p>
                        </div>

                        {project.caseStudy && (
                          <div className="carousel-cta-row">
                            <button
                              className="carousel-cta"
                              onClick={() => setActiveCase(project.caseStudy!)}
                              data-cursor="disable"
                            >
                              <MdMenuBook /> Read case study
                            </button>
                            {project.link && (
                              <a
                                className="carousel-cta carousel-cta-ghost"
                                href={project.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-cursor="disable"
                              >
                                Live demo <MdArrowOutward />
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="carousel-image-wrapper">
                      {project.cover === "coca-cola" ? (
                        <CocaColaCover
                          onOpen={() => setActiveCase(project.caseStudy!)}
                        />
                      ) : (
                        <WorkImage
                          image={project.image!}
                          alt={project.title}
                          link={project.link}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dot Indicators */}
          <div className="carousel-dots">
            {projects.map((_, index) => (
              <button
                key={index}
                className={`carousel-dot ${index === currentIndex ? "carousel-dot-active" : ""
                  }`}
                onClick={() => goToSlide(index)}
                aria-label={`Go to project ${index + 1}`}
                data-cursor="disable"
              />
            ))}
          </div>
        </div>
      </div>

      {activeCase && (
        <CaseStudy data={activeCase} onClose={() => setActiveCase(null)} />
      )}
    </div>
  );
};

export default Work;
