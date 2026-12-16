"use client";

import {
  Component,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  Check,
  Droplets,
  Plus,
  RotateCcw,
  ScanFace,
  Sparkles,
  Syringe,
  Trash2,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/format";

const TREATMENT_MODES = [
  { id: "Botox", unit: "U", defaultDose: 10, icon: Syringe },
  { id: "Filler", unit: "ml", defaultDose: 0.5, icon: Droplets },
  { id: "Laser", unit: "passes", defaultDose: 2, icon: Zap },
] as const;

export type TreatmentMode = (typeof TREATMENT_MODES)[number]["id"];

const FACE_ZONES = [
  {
    id: "forehead",
    index: "01",
    label: "Forehead",
    position: [0, 0.82, 0.74] as [number, number, number],
    defaultMode: "Botox" as TreatmentMode,
    defaultDose: 12,
    hint: "Upper face · horizontal expression lines",
  },
  {
    id: "glabella",
    index: "02",
    label: "Glabella",
    position: [0, 0.53, 0.88] as [number, number, number],
    defaultMode: "Botox" as TreatmentMode,
    defaultDose: 18,
    hint: "Between the brows · frown lines",
  },
  {
    id: "periorbital",
    index: "03",
    label: "Periorbital",
    position: [-0.29, 0.27, 0.87] as [number, number, number],
    defaultMode: "Botox" as TreatmentMode,
    defaultDose: 8,
    hint: "Around the eyes · crow's feet and tear trough",
  },
  {
    id: "midface",
    index: "04",
    label: "Mid-face",
    position: [0.44, 0.05, 0.75] as [number, number, number],
    defaultMode: "Filler" as TreatmentMode,
    defaultDose: 1,
    hint: "Cheek · volume and mid-face support",
  },
  {
    id: "nasolabial",
    index: "05",
    label: "Nasolabial",
    position: [0.28, -0.14, 0.82] as [number, number, number],
    defaultMode: "Filler" as TreatmentMode,
    defaultDose: 0.8,
    hint: "Fold · smile lines and volume loss",
  },
  {
    id: "lips",
    index: "06",
    label: "Lips",
    position: [0, -0.31, 0.95] as [number, number, number],
    defaultMode: "Filler" as TreatmentMode,
    defaultDose: 0.6,
    hint: "Perioral · shape, hydration and definition",
  },
  {
    id: "jawline",
    index: "07",
    label: "Jawline",
    position: [0.56, -0.48, 0.54] as [number, number, number],
    defaultMode: "Filler" as TreatmentMode,
    defaultDose: 1,
    hint: "Lower face · contour and definition",
  },
  {
    id: "chin",
    index: "08",
    label: "Chin",
    position: [0, -0.8, 0.69] as [number, number, number],
    defaultMode: "Filler" as TreatmentMode,
    defaultDose: 0.5,
    hint: "Lower face · projection and balance",
  },
] as const;

type FaceZone = (typeof FACE_ZONES)[number];
export type FaceZoneId = FaceZone["id"];

export interface TreatmentEntry {
  id: string;
  zoneId: FaceZoneId;
  zoneLabel: string;
  zoneIndex: string;
  mode: TreatmentMode;
  dose: number;
  unit: string;
  notes: string;
  time: string;
}

function modeMeta(mode: TreatmentMode) {
  return TREATMENT_MODES.find((item) => item.id === mode) ?? TREATMENT_MODES[0];
}

function formatDose(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
}

/* ----------------------------- 3D scene ----------------------------- */

const SKIN = "#D9C2AC";
const SKIN_SHADE = "#CEB59F";
const FEATURE = "#6B5445";

const Y_AXIS = new THREE.Vector3(0, 1, 0);

function idleMotionEnabled() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function FaceMarker({
  zone,
  active,
  onSelect,
  markerRef,
}: {
  zone: FaceZone;
  active: boolean;
  onSelect: (id: FaceZoneId) => void;
  markerRef: (node: HTMLButtonElement | null) => void;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      ref={markerRef}
      type="button"
      aria-label={`Select ${zone.label} zone`}
      aria-pressed={active}
      onClick={() => onSelect(zone.id)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      style={{ visibility: "hidden", willChange: "transform" }}
      className={cn(
        "pointer-events-auto absolute left-0 top-0 isolate grid h-7 w-7 place-items-center rounded-full border text-[0.5625rem] font-semibold tabular-nums shadow-[0_6px_18px_rgba(30,28,26,0.28)] transition-all duration-300",
        active
          ? "z-20 scale-110 border-ink bg-ink text-cream"
          : "z-10 border-cream/80 bg-cream/90 text-ink hover:z-30 hover:scale-110 hover:bg-ink hover:text-cream",
      )}
    >
      {active ? (
        <span
          className="absolute inset-0 -z-10 animate-ping rounded-full bg-ink/25"
          aria-hidden="true"
        />
      ) : null}
      {zone.index}
      <span
        className={cn(
          "pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full border border-cream/15 bg-ink/92 px-2.5 py-1 text-[0.5625rem] font-semibold uppercase tracking-[0.12em] text-cream shadow-lg backdrop-blur-sm transition-opacity duration-200",
          hovered || active ? "opacity-100" : "opacity-0",
        )}
      >
        {zone.label}
      </span>
    </button>
  );
}

/**
 * Projects the zone coordinates into the map container every frame so the
 * markers stay glued to the face while it breathes or the user orbits it.
 * Plain DOM buttons keep the overlay accessible and avoid extra React roots.
 */
function MarkerProjector({
  markerRefs,
}: {
  markerRefs: RefObject<Array<HTMLButtonElement | null>>;
}) {
  const point = useRef(new THREE.Vector3());

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    const motion = idleMotionEnabled() ? 1 : 0;
    const rotationY = Math.sin(elapsed * 0.36) * 0.075 * motion;
    const offsetY = Math.sin(elapsed * 0.52) * 0.012 * motion;

    FACE_ZONES.forEach((zone, index) => {
      const marker = markerRefs.current[index];
      if (!marker) return;

      point.current.set(zone.position[0], zone.position[1], zone.position[2]);
      point.current.applyAxisAngle(Y_AXIS, rotationY);
      point.current.y += offsetY;
      point.current.project(state.camera);

      const x = (point.current.x * 0.5 + 0.5) * state.size.width;
      const y = (-point.current.y * 0.5 + 0.5) * state.size.height;
      const visible =
        point.current.z > -1 &&
        point.current.z < 1 &&
        Math.abs(point.current.x) < 1.1 &&
        Math.abs(point.current.y) < 1.1;

      marker.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      marker.style.visibility = visible ? "visible" : "hidden";
      marker.style.pointerEvents = visible ? "auto" : "none";
    });
  });

  return null;
}

function FaceSculpture() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const elapsed = state.clock.getElapsedTime();
    const motion = idleMotionEnabled() ? 1 : 0;
    groupRef.current.rotation.y = Math.sin(elapsed * 0.36) * 0.075 * motion;
    groupRef.current.position.y = Math.sin(elapsed * 0.52) * 0.012 * motion;
  });

  return (
    <group ref={groupRef}>
      {/* Shoulders and neck */}
      <mesh position={[0, -1.5, -0.06]} scale={[1.32, 0.42, 0.6]}>
        <sphereGeometry args={[1, 48, 32]} />
        <meshStandardMaterial color="#CDB8A3" roughness={0.88} />
      </mesh>
      <mesh position={[0, -1.08, -0.04]}>
        <cylinderGeometry args={[0.34, 0.43, 0.95, 48]} />
        <meshStandardMaterial color={SKIN_SHADE} roughness={0.82} />
      </mesh>

      {/* Head, jaw and cheeks */}
      <mesh position={[0, 0.22, 0]} scale={[0.79, 1.0, 0.85]}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial color={SKIN} roughness={0.74} />
      </mesh>
      <mesh position={[0, -0.42, 0.08]} scale={[0.63, 0.6, 0.66]}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshStandardMaterial color={SKIN} roughness={0.74} />
      </mesh>
      <mesh position={[-0.36, 0.04, 0.55]} scale={[0.26, 0.24, 0.23]}>
        <sphereGeometry args={[1, 40, 40]} />
        <meshStandardMaterial color={SKIN} roughness={0.76} />
      </mesh>
      <mesh position={[0.36, 0.04, 0.55]} scale={[0.26, 0.24, 0.23]}>
        <sphereGeometry args={[1, 40, 40]} />
        <meshStandardMaterial color={SKIN} roughness={0.76} />
      </mesh>

      {/* Ears */}
      <mesh position={[-0.78, 0.22, -0.02]} scale={[0.11, 0.2, 0.15]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color={SKIN_SHADE} roughness={0.8} />
      </mesh>
      <mesh position={[0.78, 0.22, -0.02]} scale={[0.11, 0.2, 0.15]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color={SKIN_SHADE} roughness={0.8} />
      </mesh>

      {/* Brows and closed eyes */}
      <mesh position={[-0.28, 0.49, 0.785]} rotation={[0.1, 0, 0.12]} scale={[0.2, 0.032, 0.04]}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color={FEATURE} roughness={0.62} />
      </mesh>
      <mesh position={[0.28, 0.49, 0.785]} rotation={[-0.1, 0, -0.12]} scale={[0.2, 0.032, 0.04]}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color={FEATURE} roughness={0.62} />
      </mesh>
      <mesh position={[-0.27, 0.345, 0.805]} rotation={[0, 0, 0.035]} scale={[0.15, 0.035, 0.035]}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color="#5C483B" roughness={0.52} />
      </mesh>
      <mesh position={[0.27, 0.345, 0.805]} rotation={[0, 0, -0.035]} scale={[0.15, 0.035, 0.035]}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial color="#5C483B" roughness={0.52} />
      </mesh>

      {/* Nose */}
      <mesh position={[0, 0.19, 0.855]}>
        <capsuleGeometry args={[0.075, 0.38, 8, 24]} />
        <meshStandardMaterial color={SKIN} roughness={0.72} />
      </mesh>
      <mesh position={[0, -0.045, 0.935]} scale={[0.12, 0.105, 0.14]}>
        <sphereGeometry args={[1, 36, 36]} />
        <meshStandardMaterial color={SKIN} roughness={0.72} />
      </mesh>
      <mesh position={[-0.092, -0.085, 0.9]} scale={[0.07, 0.05, 0.08]}>
        <sphereGeometry args={[1, 28, 28]} />
        <meshStandardMaterial color={SKIN} roughness={0.74} />
      </mesh>
      <mesh position={[0.092, -0.085, 0.9]} scale={[0.07, 0.05, 0.08]}>
        <sphereGeometry args={[1, 28, 28]} />
        <meshStandardMaterial color={SKIN} roughness={0.74} />
      </mesh>

      {/* Lips */}
      <mesh position={[0, -0.275, 0.82]} rotation={[-0.08, 0, 0]} scale={[0.205, 0.05, 0.078]}>
        <sphereGeometry args={[1, 36, 28]} />
        <meshStandardMaterial color="#B57F70" roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.34, 0.828]} scale={[0.19, 0.068, 0.082]}>
        <sphereGeometry args={[1, 36, 28]} />
        <meshStandardMaterial color="#B57F70" roughness={0.55} />
      </mesh>

      {/* Plinth */}
      <mesh position={[0, -1.93, -0.03]}>
        <cylinderGeometry args={[1.02, 1.18, 0.24, 64]} />
        <meshStandardMaterial color="#E9E1D5" roughness={0.9} />
      </mesh>
      <mesh position={[0, -2.085, -0.03]}>
        <cylinderGeometry args={[1.2, 1.24, 0.07, 64]} />
        <meshStandardMaterial color="#D9CFC2" roughness={0.92} />
      </mesh>
    </group>
  );
}

function SceneFallback() {
  return (
    <div className="absolute inset-0 grid place-items-center p-8 text-center">
      <div className="max-w-xs">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-line bg-ivory text-ink">
          <ScanFace size={22} strokeWidth={1.6} />
        </span>
        <p className="mt-4 font-display text-xl font-medium tracking-[-0.035em] text-ink">
          3D preview unavailable
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          WebGL could not start in this browser. You can still select a facial
          zone below and log the treatment plan.
        </p>
      </div>
    </div>
  );
}

class SceneBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("3D face viewer failed; showing the zone selector fallback.", error);
  }

  render() {
    return this.state.failed ? <SceneFallback /> : this.props.children;
  }
}

/* --------------------------- Main component --------------------------- */

interface ApiTreatmentEntry {
  id: string;
  zoneId: string;
  zoneLabel: string;
  zoneIndex: string;
  mode: string;
  dose: number;
  unit: string;
  notes: string;
  time: string;
}

function mapApiEntry(entry: ApiTreatmentEntry): TreatmentEntry {
  return {
    id: entry.id,
    zoneId: entry.zoneId as FaceZoneId,
    zoneLabel: entry.zoneLabel,
    zoneIndex: entry.zoneIndex,
    mode: entry.mode as TreatmentMode,
    dose: entry.dose,
    unit: entry.unit,
    notes: entry.notes,
    time: entry.time,
  };
}

export interface FaceTreatment3DProps {
  patientId?: string;
  patientName?: string;
  className?: string;
}

export default function FaceTreatment3D({
  patientId,
  patientName,
  className,
}: FaceTreatment3DProps) {
  const [selectedZoneId, setSelectedZoneId] = useState<FaceZoneId>("glabella");
  const selectedZone =
    FACE_ZONES.find((zone) => zone.id === selectedZoneId) ?? FACE_ZONES[1];

  const [mode, setMode] = useState<TreatmentMode>(selectedZone.defaultMode);
  const [dose, setDose] = useState(String(selectedZone.defaultDose));
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [lastLogged, setLastLogged] = useState<string | null>(null);
  const [entries, setEntries] = useState<TreatmentEntry[]>([]);
  const markerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeMeta = modeMeta(mode);

  useEffect(() => {
    if (!patientId) return;
    const controller = new AbortController();

    void (async () => {
      try {
        const response = await fetch(
          `/api/treatment-logs?patientId=${encodeURIComponent(patientId)}`,
          { signal: controller.signal },
        );
        if (!response.ok) return;
        const data = (await response.json()) as {
          entries?: ApiTreatmentEntry[];
        };
        if (!Array.isArray(data.entries)) return;
        setEntries(data.entries.map(mapApiEntry));
      } catch {
        // Keep the local session log when the API or database is unavailable.
      }
    })();

    return () => controller.abort();
  }, [patientId]);

  const handleSelectZone = (id: FaceZoneId) => {
    const zone = FACE_ZONES.find((item) => item.id === id);
    if (!zone) return;
    setSelectedZoneId(zone.id);
    setMode(zone.defaultMode);
    setDose(String(zone.defaultDose));
    setError(null);
    setLastLogged(null);
  };

  const handleModeChange = (nextMode: TreatmentMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setDose(String(modeMeta(nextMode).defaultDose));
    setError(null);
    setLastLogged(null);
  };

  const handleDoseChange = (value: string) => {
    setDose(value);
    setError(null);
    setLastLogged(null);
  };

  const handleLog = () => {
    const parsed = Number.parseFloat(dose.replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError("Enter a dosage greater than zero before logging.");
      return;
    }
    const upperLimit = mode === "Botox" ? 400 : mode === "Filler" ? 20 : 60;
    if (parsed > upperLimit) {
      setError(
        `That dose looks unusually high for ${mode.toLowerCase()}. Please check the value.`,
      );
      return;
    }

    const time = new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const entry: TreatmentEntry = {
      id:
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `entry-${Date.now()}`,
      zoneId: selectedZone.id,
      zoneLabel: selectedZone.label,
      zoneIndex: selectedZone.index,
      mode,
      dose: parsed,
      unit: activeMeta.unit,
      notes: notes.trim(),
      time,
    };

    setEntries((current) => [entry, ...current]);
    setNotes("");
    setError(null);
    setLastLogged(
      `${selectedZone.label} ${mode.toLowerCase()} logged — ${formatDose(parsed)} ${activeMeta.unit}.`,
    );

    if (patientId) {
      void (async () => {
        try {
          const response = await fetch("/api/treatment-logs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              patientId,
              zoneId: selectedZone.id,
              zoneLabel: selectedZone.label,
              zoneIndex: selectedZone.index,
              mode,
              dose: parsed,
              notes: entry.notes,
            }),
          });
          if (!response.ok) return;
          const data = (await response.json()) as {
            entry?: ApiTreatmentEntry;
          };
          if (!data.entry) return;
          const saved = mapApiEntry(data.entry);
          setEntries((current) =>
            current.map((item) => (item.id === entry.id ? saved : item)),
          );
        } catch {
          // The optimistic entry stays visible if the API is unavailable.
        }
      })();
    }
  };

  const handleRemove = (id: string) => {
    setEntries((current) => current.filter((entry) => entry.id !== id));
    setLastLogged(null);
    if (patientId) {
      void fetch(`/api/treatment-logs/${encodeURIComponent(id)}`, {
        method: "DELETE",
      }).catch(() => undefined);
    }
  };

  const handleClearLog = () => {
    const ids = entries.map((entry) => entry.id);
    setEntries([]);
    setLastLogged(null);
    if (patientId) {
      void Promise.all(
        ids.map((id) =>
          fetch(`/api/treatment-logs/${encodeURIComponent(id)}`, {
            method: "DELETE",
          }).catch(() => undefined),
        ),
      );
    }
  };

  return (
    <section
      className={cn(
        "overflow-hidden rounded-[1.75rem] border border-line bg-ivory",
        className,
      )}
      aria-label="3D facial treatment map"
    >
      <div className="grid lg:grid-cols-[1.06fr_0.94fr]">
        <div className="flex flex-col border-b border-line lg:border-b-0 lg:border-r">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-5 sm:px-6">
            <div>
              <p className="eyebrow text-muted">3D treatment studio</p>
              <h2 className="mt-1.5 font-display text-[1.8rem] font-medium leading-none tracking-[-0.045em] text-ink">
                Facial zone map
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1.5 text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-muted">
              <Sparkles size={12} strokeWidth={1.8} />
              Live demo
            </span>
          </div>

          <div
            className="relative isolate h-[440px] w-full overflow-hidden sm:h-[520px] xl:h-[560px]"
            style={{
              background:
                "radial-gradient(circle at 50% 38%, #FAF8F5 0%, #EFEBE3 52%, #E7E1D8 100%)",
            }}
          >
            <SceneBoundary>
              <Canvas
                dpr={[1, 1.75]}
                camera={{ position: [0, 0.25, 6.1], fov: 36, near: 0.1, far: 40 }}
                gl={{
                  antialias: true,
                  alpha: true,
                  powerPreference: "high-performance",
                }}
                style={{ width: "100%", height: "100%" }}
              >
                <ambientLight intensity={0.85} color="#FFF6EB" />
                <directionalLight
                  position={[3.4, 4.4, 5]}
                  intensity={2.5}
                  color="#FFF4E6"
                />
                <directionalLight
                  position={[-4, 2, 3]}
                  intensity={0.85}
                  color="#E8DCD0"
                />
                <pointLight position={[2.5, -1.5, 3]} intensity={10} color="#FFE8D2" />
                <FaceSculpture />
                <MarkerProjector markerRefs={markerRefs} />
                <ContactShadows
                  position={[0, -2.14, 0]}
                  opacity={0.34}
                  scale={5.5}
                  blur={2.8}
                  far={4.5}
                  color="#5b4a3a"
                />
                <OrbitControls
                  makeDefault
                  target={[0, -0.22, 0]}
                  enablePan={false}
                  enableZoom={false}
                  rotateSpeed={0.55}
                  minPolarAngle={Math.PI / 2 - 0.42}
                  maxPolarAngle={Math.PI / 2 + 0.14}
                  minAzimuthAngle={-0.85}
                  maxAzimuthAngle={0.85}
                />
              </Canvas>
            </SceneBoundary>

            <div className="pointer-events-none absolute inset-0 z-10">
              {FACE_ZONES.map((zone, index) => (
                <FaceMarker
                  key={zone.id}
                  zone={zone}
                  active={zone.id === selectedZoneId}
                  onSelect={handleSelectZone}
                  markerRef={(node) => {
                    markerRefs.current[index] = node;
                  }}
                />
              ))}
            </div>

            <div className="pointer-events-none absolute left-4 top-4 z-20 flex items-center gap-2 rounded-full border border-ink/8 bg-ivory/80 px-3 py-1.5 text-[0.625rem] font-medium text-muted backdrop-blur-md">
              <RotateCcw size={11} strokeWidth={1.9} />
              Drag to rotate · click a marker
            </div>
            <div className="pointer-events-none absolute right-4 top-4 z-20 rounded-full border border-ink/8 bg-ink px-3 py-1.5 text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-cream">
              {selectedZone.index} · {selectedZone.label}
            </div>
            {patientName ? (
              <div className="pointer-events-none absolute bottom-4 left-4 z-20 rounded-full border border-ink/8 bg-ivory/80 px-3 py-1.5 text-[0.625rem] font-medium text-muted backdrop-blur-md">
                Chart · {patientName}
              </div>
            ) : null}
          </div>

          <div className="border-t border-line px-5 py-4 sm:px-6">
            <p className="mb-2.5 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted">
              Quick zone select
            </p>
            <div className="flex flex-wrap gap-1.5">
              {FACE_ZONES.map((zone) => {
                const active = zone.id === selectedZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectZone(zone.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.6875rem] font-medium transition-all duration-300",
                      active
                        ? "border-ink bg-ink text-cream"
                        : "border-line bg-cream/50 text-muted hover:border-ink/25 hover:text-ink",
                    )}
                  >
                    <span
                      className={cn(
                        "text-[0.5625rem] tabular-nums",
                        active ? "text-cream/50" : "text-muted/60",
                      )}
                    >
                      {zone.index}
                    </span>
                    {zone.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col px-5 py-6 sm:px-6">
          <p className="eyebrow text-muted">Log a treatment step</p>
          <div className="mt-2 flex items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-[2rem] font-medium leading-none tracking-[-0.05em] text-ink">
                {selectedZone.label}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {selectedZone.hint}
              </p>
            </div>
            <span className="font-display text-4xl font-medium leading-none tracking-[-0.06em] text-line">
              {selectedZone.index}
            </span>
          </div>

          <fieldset className="mt-6">
            <legend className="field-label">Treatment type</legend>
            <div className="grid grid-cols-3 gap-2">
              {TREATMENT_MODES.map((item) => {
                const Icon = item.icon;
                const active = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleModeChange(item.id)}
                    className={cn(
                      "flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-xs font-semibold transition-all duration-300",
                      active
                        ? "border-ink bg-ink text-cream shadow-[0_14px_28px_-20px_rgba(30,28,26,0.6)]"
                        : "border-line bg-cream/50 text-ink hover:border-ink/25 hover:bg-cream",
                    )}
                  >
                    <Icon size={16} strokeWidth={1.7} />
                    {item.id}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-5">
            <label htmlFor="face-dose" className="field-label">
              Dosage / units
            </label>
            <div className="relative">
              <input
                id="face-dose"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.1"
                value={dose}
                onChange={(event) => handleDoseChange(event.target.value)}
                className="field !pr-24 tabular-nums"
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-line bg-sand px-3 py-1 text-[0.6875rem] font-semibold text-muted">
                {activeMeta.unit}
              </span>
            </div>
            <p className="mt-1.5 text-[0.6875rem] leading-relaxed text-muted">
              Demo entry only. Confirm all dosing against your clinical
              protocol and product labelling.
            </p>
          </div>

          <div className="mt-5">
            <label htmlFor="face-notes" className="field-label">
              Session notes
            </label>
            <textarea
              id="face-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
              maxLength={280}
              placeholder="Product, technique, landmarks, aftercare or review timing…"
              className="field resize-none"
            />
            <div className="mt-1 flex justify-end text-[0.625rem] text-muted">
              {notes.length}/280
            </div>
          </div>

          {error ? (
            <p
              className="mt-2 rounded-xl border border-clay/25 bg-clay/8 px-3.5 py-2.5 text-xs text-clay"
              role="alert"
            >
              {error}
            </p>
          ) : null}
          {lastLogged ? (
            <p
              className="mt-3 flex items-start gap-2 rounded-xl border border-sage/20 bg-sage/8 px-3.5 py-2.5 text-xs leading-relaxed text-sage"
              role="status"
              aria-live="polite"
            >
              <Check size={13} strokeWidth={2.2} className="mt-0.5 shrink-0" />
              {lastLogged}
            </p>
          ) : null}

          <button
            type="button"
            onClick={handleLog}
            className="btn btn-dark mt-5 w-full"
          >
            <Plus size={15} strokeWidth={2} />
            Log {mode.toLowerCase()} · {selectedZone.label}
          </button>
        </div>
      </div>

      <div className="border-t border-line bg-cream/45 px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="eyebrow text-muted">Session log</span>
            <span className="rounded-full border border-line bg-ivory px-2 py-0.5 text-[0.625rem] font-semibold tabular-nums text-ink">
              {entries.length} {entries.length === 1 ? "entry" : "entries"}
            </span>
          </div>
          {entries.length > 0 ? (
            <button
              type="button"
              onClick={handleClearLog}
              className="inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-muted transition-colors hover:text-clay"
            >
              <RotateCcw size={12} strokeWidth={1.8} />
              Clear log
            </button>
          ) : null}
        </div>

        {entries.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-dark bg-ivory/60 px-5 py-8 text-center">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-cream text-muted">
              <ScanFace size={18} strokeWidth={1.6} />
            </span>
            <p className="mt-3 text-sm font-medium text-ink">
              No treatment steps logged yet.
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
              Click a marker on the 3D face or choose a zone, pick a modality,
              add the dose and session notes, then log the step to build today&apos;s
              plan.
            </p>
          </div>
        ) : (
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="flex items-start gap-3 rounded-2xl border border-line bg-ivory px-4 py-3.5"
              >
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-[0.5625rem] font-semibold tabular-nums text-cream">
                  {entry.zoneIndex}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="text-sm font-semibold text-ink">
                      {entry.zoneLabel}
                    </p>
                    <span className="rounded-full border border-line bg-sand px-2 py-0.5 text-[0.625rem] font-semibold text-muted">
                      {entry.mode}
                    </span>
                    <span className="text-xs font-medium tabular-nums text-ink">
                      {formatDose(entry.dose)} {entry.unit}
                    </span>
                  </div>
                  {entry.notes ? (
                    <p className="mt-1.5 break-words text-xs leading-relaxed text-muted">
                      {entry.notes}
                    </p>
                  ) : null}
                  <p className="mt-1.5 text-[0.625rem] uppercase tracking-[0.12em] text-muted/70">
                    Logged at {entry.time}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(entry.id)}
                  aria-label={`Remove ${entry.zoneLabel} ${entry.mode} entry`}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-clay/10 hover:text-clay"
                >
                  <Trash2 size={14} strokeWidth={1.7} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
