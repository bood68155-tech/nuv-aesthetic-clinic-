"use client";

import {
  Component,
  type ReactNode,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { Canvas } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import { cn } from "@/lib/format";

type Gender = "female" | "male";

const MODELS: Record<Gender, { url: string; label: string }> = {
  female: { url: "/models/female-bust.glb", label: "Female" },
  male: { url: "/models/male-bust.glb", label: "Male" },
};

/** Target height of every bust in scene units, so both fill the frame alike. */
const BUST_HEIGHT = 2.35;

function Bust({ gender }: { gender: Gender }) {
  const gltf = useGLTF(MODELS[gender].url);

  const prepared = useMemo(() => {
    const object = gltf.scene.clone(true);
    const materials: THREE.Material[] = [];
    object.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const source = child.material as THREE.MeshStandardMaterial;
      const material = new THREE.MeshStandardMaterial({
        map: source.map ?? null,
        color: source.map ? 0xffffff : source.color,
        roughness: child.name === "Cap" ? 0.85 : 0.62,
        metalness: 0,
        envMapIntensity: 0.75,
        side: child.name === "Cap" ? THREE.DoubleSide : THREE.FrontSide,
      });
      child.material = material;
      child.frustumCulled = false;
      materials.push(material);
    });

    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    const scale = BUST_HEIGHT / Math.max(size.y, 0.001);
    object.scale.setScalar(scale);
    object.position.set(
      -centre.x * scale,
      -centre.y * scale - 0.05,
      -centre.z * scale,
    );
    return { object, materials };
  }, [gltf]);

  useEffect(() => {
    const { materials } = prepared;
    return () => materials.forEach((material) => material.dispose());
  }, [prepared]);

  return <primitive object={prepared.object} />;
}

function Studio() {
  return (
    <Environment resolution={128} frames={1} environmentIntensity={0.55}>
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#FFF3E6"
        position={[2.5, 3, 4]}
        scale={[5, 4, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={1.1}
        color="#F4E6D6"
        position={[-4, 1, 2.5]}
        scale={[4, 5, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={1.4}
        color="#FFE4C8"
        position={[-1.5, 2.5, -4.5]}
        scale={[5, 3, 1]}
        target={[0, 0, 0]}
      />
    </Environment>
  );
}

function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Still portrait shown when WebGL is unavailable or the scene fails. */
function StillPortrait({ alt }: { alt: string }) {
  return (
    <Image
      src="/images/studio-3d.webp"
      alt={alt}
      fill
      sizes="(min-width: 1024px) 40vw, 100vw"
      className="object-cover"
    />
  );
}

/** Keeps a WebGL failure inside the viewer instead of breaking the page. */
class ViewerBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("3D portrait viewer failed; showing a still image.", error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Lightweight 3D portrait viewer for the public site: just the two busts,
 * a gentle turntable and drag-to-rotate. Rendering pauses whenever the
 * viewer is off screen or the tab is hidden.
 */
export interface BustShowcaseLabels {
  drag: string;
  female: string;
  male: string;
  group: string;
  still: string;
}

const DEFAULT_LABELS: BustShowcaseLabels = {
  drag: "Drag to rotate",
  female: "Female",
  male: "Male",
  group: "3D portrait",
  still: "3D portrait of the female model",
};

export default function BustShowcase({
  className,
  labels = DEFAULT_LABELS,
}: {
  className?: string;
  labels?: BustShowcaseLabels;
}) {
  const [gender, setGender] = useState<Gender>("female");
  const [visible, setVisible] = useState(false);
  const [canRender] = useState(webglAvailable);
  const container = useRef<HTMLDivElement>(null);
  const reducedMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  useEffect(() => {
    const node = container.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    useGLTF.preload(MODELS.male.url);
  }, []);

  return (
    <div
      ref={container}
      className={cn(
        "relative overflow-hidden rounded-[4px] bg-gold",
        className,
      )}
    >
      {canRender ? (
        <ViewerBoundary fallback={<StillPortrait alt={labels.still} />}>
          <Canvas
            frameloop={visible ? "always" : "never"}
            dpr={[1, 1.5]}
            camera={{ position: [0, 0.15, 5.6], fov: 30, near: 0.1, far: 30 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.NeutralToneMapping;
              gl.toneMappingExposure = 1.02;
            }}
            style={{ width: "100%", height: "100%", touchAction: "pan-y" }}
          >
            <hemisphereLight args={["#FFF9F1", "#CFC2B3", 0.55]} />
            <directionalLight
              position={[3.2, 4.2, 5.2]}
              intensity={1.5}
              color="#FFF6EC"
            />
            <directionalLight
              position={[-4.6, 1.2, 3.4]}
              intensity={0.5}
              color="#F3ECE3"
            />
            <directionalLight
              position={[-2.4, 3, -4.8]}
              intensity={0.9}
              color="#FFEEDD"
            />
            <Suspense fallback={null}>
              <Studio />
              <Bust gender={gender} />
            </Suspense>
            <OrbitControls
              makeDefault
              enablePan={false}
              enableZoom={false}
              enableDamping
              dampingFactor={0.08}
              rotateSpeed={0.6}
              autoRotate={!reducedMotion}
              autoRotateSpeed={0.9}
              minPolarAngle={Math.PI / 2 - 0.3}
              maxPolarAngle={Math.PI / 2 + 0.12}
            />
          </Canvas>
        </ViewerBoundary>
      ) : (
        <StillPortrait alt={labels.still} />
      )}

      {canRender ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
          <span className="eyebrow rounded-full bg-cream/85 px-3 py-1.5 text-ink">
            {labels.drag}
          </span>
          <div
            role="group"
            aria-label={labels.group}
            className="pointer-events-auto inline-flex rounded-full bg-cream/85 p-1"
          >
            {(Object.keys(MODELS) as Gender[]).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={gender === id}
                onClick={() => setGender(id)}
                className={cn(
                  "eyebrow rounded-full px-3.5 py-1.5 transition-colors duration-300",
                  gender === id
                    ? "bg-ink text-cream"
                    : "text-ink hover:bg-ink/10",
                )}
              >
                {id === "female" ? labels.female : labels.male}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
