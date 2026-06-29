import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows } from "@react-three/drei";
import { GLTFLoader, DRACOLoader } from "three-stdlib";
import * as THREE from "three";
import { useLoading } from "../context/LoadingProvider";
import "./styles/PCSection.css";

const SCALE = 0.25;
const POS: [number, number, number] = [0.61 * SCALE, -2.265 * SCALE, -1.56 * SCALE];
const ORIG_CAM = new THREE.Vector3(0, 0, 5);
const ORIG_TARGET = new THREE.Vector3(0, 0, 0);

type ActiveSpec = "editor" | "github" | null;

const SPEC_TEXTURE: Record<NonNullable<ActiveSpec>, string> = {
  editor: "/images/best-vscode-extensions-header2.png",
  github: "/images/Github.png",
};

function PCScene({
  activeSpec,
  controlCamera,
}: {
  activeSpec: ActiveSpec;
  controlCamera: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null!);
  const [pcScene, setPcScene] = useState<THREE.Group | null>(null);
  const screenRef = useRef<THREE.Mesh | null>(null);
  const origMapRef = useRef<THREE.Texture | null>(null);
  const origEmissiveMapRef = useRef<THREE.Texture | null>(null);
  const origEmissiveRef = useRef(new THREE.Color(0, 0, 0));
  const origUVsRef = useRef<Float32Array | null>(null);
  const { camera } = useThree();

  const zoomedCamPos = useRef(new THREE.Vector3());
  const zoomedLookAt = useRef(new THREE.Vector3());
  const camPosLerp = useRef(ORIG_CAM.clone());
  const camTargLerp = useRef(ORIG_TARGET.clone());
  const zoomReady = useRef(false);

  const zoomedIn = activeSpec !== null;

  // Load model
  useEffect(() => {
    let cancelled = false;
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("/draco/");
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);
    loader.load(
      "/models/PC.glb",
      (gltf) => {
        if (cancelled) return;
        gltf.scene.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          if (obj.name !== "MY_SCREEN_MY_SCREEN_0") return;
          screenRef.current = obj;
          const mat = (
            Array.isArray(obj.material) ? obj.material[0] : obj.material
          ) as THREE.MeshStandardMaterial;
          origMapRef.current = mat.map;
          origEmissiveMapRef.current = mat.emissiveMap;
          origEmissiveRef.current.copy(mat.emissive);
          const uvAttr = obj.geometry.getAttribute("uv") as THREE.BufferAttribute;
          if (uvAttr) origUVsRef.current = new Float32Array(uvAttr.array as Float32Array);
        });
        setPcScene(gltf.scene);
      },
      undefined,
      (err) => console.error("PC.glb load error:", err)
    );
    return () => {
      cancelled = true;
      dracoLoader.dispose();
    };
  }, []);

  // Swap screen texture based on which spec is active
  useEffect(() => {
    const mesh = screenRef.current;
    if (!mesh) return;
    const mat = (
      Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
    ) as THREE.MeshStandardMaterial;

    if (activeSpec) {
      // Fix horizontal mirror at geometry level by flipping U coordinates.
      // This is axis-independent — doesn't touch V so vertical stays correct.
      if (origUVsRef.current) {
        const uvAttr = mesh.geometry.getAttribute("uv") as THREE.BufferAttribute;
        const uv = uvAttr.array as Float32Array;
        for (let i = 0; i < uv.length; i += 2) {
          uv[i]     = origUVsRef.current[i];         // leave U (avoids horizontal mirror)
          uv[i + 1] = 1 - origUVsRef.current[i + 1]; // flip V (fixes upside down)
        }
        uvAttr.needsUpdate = true;
      }
      new THREE.TextureLoader().load(SPEC_TEXTURE[activeSpec], (tex) => {
        tex.flipY = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        mat.map = tex;
        mat.emissiveMap = tex;
        mat.emissive.set(0.15, 0.15, 0.15);
        mat.needsUpdate = true;
      });
    } else {
      if (origUVsRef.current) {
        const uvAttr = mesh.geometry.getAttribute("uv") as THREE.BufferAttribute;
        const uv = uvAttr.array as Float32Array;
        for (let i = 0; i < uv.length; i += 2) {
          uv[i]     = origUVsRef.current[i];
          uv[i + 1] = origUVsRef.current[i + 1];
        }
        uvAttr.needsUpdate = true;
      }
      mat.map = origMapRef.current;
      mat.emissiveMap = origEmissiveMapRef.current;
      mat.emissive.copy(origEmissiveRef.current);
      mat.needsUpdate = true;
    }
  }, [activeSpec]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // Compute zoom target once the group matrix is ready
    if (pcScene && groupRef.current && !zoomReady.current) {
      groupRef.current.updateWorldMatrix(true, true);
      const wp = new THREE.Vector3();
      if (screenRef.current) {
        screenRef.current.getWorldPosition(wp);
      } else {
        groupRef.current.getWorldPosition(wp);
        wp.y += 0.35;
      }
      zoomedLookAt.current.copy(wp);
      const toScreen = wp.clone().sub(ORIG_CAM);
      const dist = toScreen.length();
      zoomedCamPos.current
        .copy(ORIG_CAM)
        .addScaledVector(toScreen.normalize(), Math.max(dist - 1.5, 0.4));
      zoomReady.current = true;
    }

    // Camera animation — runs during both zoom-in and zoom-out
    if (controlCamera && zoomReady.current) {
      if (zoomedIn) {
        camPosLerp.current.lerp(zoomedCamPos.current, 0.05);
        camTargLerp.current.lerp(zoomedLookAt.current, 0.05);
      } else {
        camPosLerp.current.lerp(ORIG_CAM, 0.06);
        camTargLerp.current.lerp(ORIG_TARGET, 0.06);
      }
      camera.position.copy(camPosLerp.current);
      camera.lookAt(camTargLerp.current);
    }

    // Floating animation (only when not in zoom-in state)
    if (groupRef.current && !zoomedIn) {
      groupRef.current.position.y = POS[1] + Math.sin(t * 0.6) * 0.12;
    }
  });

  if (!pcScene) return null;

  return (
    <group ref={groupRef} scale={SCALE} position={POS} rotation={[0, -Math.PI / 2, 0]}>
      <primitive object={pcScene} />
    </group>
  );
}

const PCSection = () => {
  const { isLoading } = useLoading();
  const [activeSpec, setActiveSpec] = useState<ActiveSpec>(null);
  const [controlCamera, setControlCamera] = useState(false);
  const [inView, setInView] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const returnTimer = useRef<ReturnType<typeof setTimeout>>();

  // Only run the WebGL render loop while the PC canvas is on screen.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const zoomedIn = activeSpec !== null;

  const activateSpec = (spec: NonNullable<ActiveSpec>) => {
    clearTimeout(returnTimer.current);
    setControlCamera(true);
    setActiveSpec(spec);
  };

  const deactivate = () => {
    setActiveSpec(null);
    clearTimeout(returnTimer.current);
    returnTimer.current = setTimeout(() => setControlCamera(false), 1300);
  };

  const toggleSpec = (spec: NonNullable<ActiveSpec>) => {
    activeSpec === spec ? deactivate() : activateSpec(spec);
  };

  useEffect(() => () => clearTimeout(returnTimer.current), []);

  return (
    <div className="pc-section">
      <div className="pc-inner section-container">
        <div
          ref={wrapperRef}
          className={`pc-canvas-wrapper${zoomedIn ? " pc-canvas-zoomed" : ""}`}
          onClick={zoomedIn ? deactivate : undefined}
        >
          {zoomedIn && (
            <div className="pc-zoom-hint">Click anywhere to zoom out</div>
          )}
          {!isLoading && (
            <Canvas
              camera={{ position: [0, 0, 5], fov: 50 }}
              gl={{ alpha: true, antialias: true }}
              dpr={[1, 2]}
              frameloop={inView ? "always" : "never"}
              className="pc-canvas"
            >
              <ambientLight intensity={0.6} />
              <directionalLight position={[5, 8, 5]} intensity={1.2} />
              <pointLight position={[-3, 2, 4]} intensity={4} color="#5eead4" />
              <pointLight position={[4, 0, 2]} intensity={0.8} color="#ffffff" />
              <PCScene activeSpec={activeSpec} controlCamera={controlCamera} />
              <Suspense fallback={null}>
                <ContactShadows
                  position={[0, -1.4, 0]}
                  opacity={0.3}
                  scale={8}
                  blur={2.5}
                  far={4}
                  color="#5eead4"
                />
                <Environment
                  files="/models/char_enviorment.hdr"
                  environmentIntensity={0.45}
                />
              </Suspense>
              {!controlCamera && (
                <OrbitControls
                  enableZoom={false}
                  enablePan={false}
                  minPolarAngle={Math.PI / 5}
                  maxPolarAngle={Math.PI / 2.2}
                />
              )}
            </Canvas>
          )}
        </div>

        <div className="pc-text">
          <h2>
            My <span>Workspace</span>
          </h2>
          <p className="pc-description">
            Where ideas become interfaces. A setup built for focus, speed, and
            creative output — from rough concepts to polished, performant
            applications.
          </p>
          <div className="pc-divider" />
          <div className="pc-specs">
            <div
              className={`pc-spec-item pc-spec-item--clickable${activeSpec === "editor" ? " pc-spec-item--active" : ""}`}
              onClick={() => toggleSpec("editor")}
              title={activeSpec === "editor" ? "Click to zoom out" : "Click to see VS Code"}
            >
              <span className="spec-label">Editor</span>
              <span className="spec-value">VS Code · Cursor</span>
              <span className="pc-spec-arrow">{activeSpec === "editor" ? "✕" : "↗"}</span>
            </div>
            <div
              className={`pc-spec-item pc-spec-item--clickable${activeSpec === "github" ? " pc-spec-item--active" : ""}`}
              onClick={() => toggleSpec("github")}
              title={activeSpec === "github" ? "Click to zoom out" : "Click to see GitHub"}
            >
              <span className="spec-label">Version Control</span>
              <span className="spec-value">GitHub</span>
              <span className="pc-spec-arrow">{activeSpec === "github" ? "✕" : "↗"}</span>
            </div>
            <div className="pc-spec-item">
              <span className="spec-label">Primary Stack</span>
              <span className="spec-value">React · TypeScript · Node.js</span>
            </div>
            <div className="pc-spec-item">
              <span className="spec-label">Focus</span>
              <span className="spec-value">Frontend · UI/UX · Performance</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PCSection;
