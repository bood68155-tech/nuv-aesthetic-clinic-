"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import SignatureCanvas from "react-signature-canvas";
import {
  Check,
  CheckCircle2,
  Download,
  Eraser,
  LockKeyhole,
  PenLine,
  RotateCcw,
} from "lucide-react";
import { cn, formatLongDate } from "@/lib/format";

interface SavedConsent {
  dataUrl: string;
  signedAt: string;
  patientName: string;
  treatmentName: string;
}

export interface ConsentSignatureProps {
  patientName: string;
  patientId: string;
  treatmentName: string;
  doctorName: string;
  storageKey?: string;
  onSignedChange?: (signed: boolean) => void;
}

const CONSENT_EVENT = "nuv-consent-change";

function subscribeToConsent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}

export default function ConsentSignature({
  patientName,
  patientId,
  treatmentName,
  doctorName,
  storageKey = `nuv-consent-${patientId}`,
  onSignedChange,
}: ConsentSignatureProps) {
  const padRef = useRef<SignatureCanvas | null>(null);

  const rawConsent = useSyncExternalStore(
    subscribeToConsent,
    () => {
      try {
        return window.localStorage.getItem(storageKey);
      } catch {
        return null;
      }
    },
    () => null,
  );

  const storedConsent = useMemo<SavedConsent | null>(() => {
    if (!rawConsent) return null;
    try {
      const parsed = JSON.parse(rawConsent) as SavedConsent;
      if (parsed && typeof parsed.dataUrl === "string" && parsed.signedAt) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }, [rawConsent]);

  // Keeps the signed confirmation visible for this session when browser
  // storage is blocked or full (for example in private browsing).
  const [sessionConsent, setSessionConsent] = useState<SavedConsent | null>(
    null,
  );
  const saved = sessionConsent ?? storedConsent;

  const [understood, setUnderstood] = useState(false);
  const [consented, setConsented] = useState(false);
  const [hasInk, setHasInk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);

  const canSave = understood && consented && hasInk;

  const handleClear = useCallback(() => {
    padRef.current?.clear();
    setHasInk(false);
    setError(null);
    setJustSaved(false);
  }, []);

  const handleSave = useCallback(() => {
    if (!understood || !consented) {
      setError("Please confirm both statements before signing.");
      return;
    }
    if (!padRef.current || padRef.current.isEmpty() || !hasInk) {
      setError("Please add your signature in the pad above.");
      return;
    }

    try {
      const dataUrl = padRef.current.getTrimmedCanvas().toDataURL("image/png");
      const record: SavedConsent = {
        dataUrl,
        signedAt: new Date().toISOString(),
        patientName,
        treatmentName,
      };
      setSessionConsent(record);
      setJustSaved(true);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(record));
        window.dispatchEvent(new Event(CONSENT_EVENT));
        setStorageWarning(false);
      } catch {
        // The consent still shows as signed for this session if storage is full
        // or blocked (e.g. private browsing).
        setStorageWarning(true);
      }
      setError(null);
      onSignedChange?.(true);
      void fetch("/api/consents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId,
          patientName,
          treatmentName,
          doctorName,
          signatureDataUrl: dataUrl,
          signedAt: record.signedAt,
        }),
      }).catch(() => undefined);
    } catch {
      setError("We could not capture your signature. Please clear and try again.");
    }
  }, [
    consented,
    doctorName,
    hasInk,
    onSignedChange,
    patientId,
    patientName,
    storageKey,
    treatmentName,
    understood,
  ]);

  const handleReset = useCallback(() => {
    try {
      window.localStorage.removeItem(storageKey);
      window.dispatchEvent(new Event(CONSENT_EVENT));
    } catch {
      // Ignore storage restrictions; nothing else to reset.
    }
    padRef.current?.clear();
    setSessionConsent(null);
    setStorageWarning(false);
    setHasInk(false);
    setUnderstood(false);
    setConsented(false);
    setJustSaved(false);
    setError(null);
    onSignedChange?.(false);
  }, [onSignedChange, storageKey]);

  const handleDownload = useCallback(() => {
    if (!saved) return;
    const link = document.createElement("a");
    link.href = saved.dataUrl;
    link.download = `nuv-consent-${patientId}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }, [patientId, saved]);

  if (saved) {
    return (
      <div className="overflow-hidden rounded-[6px] border border-line bg-ivory">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-sage/12 text-sage">
              <CheckCircle2 size={16} strokeWidth={1.8} />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">
                Consent signed &amp; recorded
              </p>
              <p className="text-xs text-muted">
                Ref. NUV-C-{patientId.replace("nuv-", "")}-
                {saved.signedAt.slice(0, 10).replaceAll("-", "")}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sage/20 bg-sage/10 px-3 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-sage">
            <Check size={12} strokeWidth={2} />
            Signed
          </span>
        </div>

        <div className="grid gap-6 px-5 py-6 sm:px-6 md:grid-cols-[1fr_1.15fr]">
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-muted">
              This confirms that{" "}
              <span className="font-medium text-ink">{saved.patientName}</span>{" "}
              has reviewed and signed the digital consent for{" "}
              <span className="font-medium text-ink">{treatmentName}</span>.
            </p>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4 border-b border-line pb-2.5">
                <dt className="text-muted">Signed by</dt>
                <dd className="font-medium text-ink">{saved.patientName}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-line pb-2.5">
                <dt className="text-muted">Clinician</dt>
                <dd className="font-medium text-ink">{doctorName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Date</dt>
                <dd className="font-medium text-ink">
                  {formatLongDate(new Date(saved.signedAt))}
                </dd>
              </div>
            </dl>
            {justSaved || storageWarning ? (
              <p
                className="rounded-[6px] border border-sage/20 bg-sage/8 px-4 py-3 text-xs leading-relaxed text-sage"
                role="status"
              >
                {storageWarning
                  ? "Signature captured for this session. Browser storage is unavailable, so download a copy before closing."
                  : "Thank you — your signature has been saved to this demo record."}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col rounded-[6px] border border-line bg-cream p-4">
            <div className="flex flex-1 items-center justify-center rounded-[4px] border border-dashed border-line-dark bg-ivory p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={saved.dataUrl}
                alt={`Signature of ${saved.patientName}`}
                className="max-h-32 w-auto max-w-full object-contain"
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="btn btn-outline btn-sm"
              >
                <Download size={13} strokeWidth={1.8} />
                Download signature
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-ink"
              >
                <RotateCcw size={12} strokeWidth={1.8} />
                Sign again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[6px] border border-line bg-ivory">
      <div className="border-b border-line px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
            <LockKeyhole size={15} strokeWidth={1.8} />
            Digital informed consent
          </p>
          <span className="eyebrow text-muted">
            Form NUV-C · Rev. 2026.1
          </span>
        </div>
      </div>

      <div className="grid gap-7 px-5 py-6 sm:px-6 lg:grid-cols-[1.08fr_1fr] lg:gap-9">
        <div>
          <p className="eyebrow text-muted">Procedure</p>
          <h3 className="mt-2 font-display text-[1.7rem] font-medium leading-[1.08] tracking-[-0.04em] text-ink">
            {treatmentName}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Patient: <span className="text-ink">{patientName}</span> ·{" "}
            {patientId.toUpperCase()} <br />
            Treating clinician: <span className="text-ink">{doctorName}</span>
          </p>

          <div className="mt-6 space-y-4">
            {[
              {
                n: "01",
                title: "Informed consent",
                body: "I have had the opportunity to ask questions and understand the nature, expected benefits, alternatives and possible risks of the planned treatment.",
              },
              {
                n: "02",
                title: "Medical disclosure",
                body: "I have disclosed my relevant medical history, medications, allergies, pregnancy or breastfeeding status, and recent sun exposure or treatments.",
              },
              {
                n: "03",
                title: "Aftercare & records",
                body: "I agree to follow the aftercare guidance, attend review appointments, and allow NUV Aesthetics to store this signed consent and signature in my clinical record.",
              },
            ].map((item) => (
              <div key={item.n} className="flex gap-3.5 border-t border-line pt-4">
                <span className="eyebrow mt-0.5 shrink-0 text-muted">
                  {item.n}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                  <p className="mt-1 text-[0.8125rem] leading-[1.65] text-muted">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <div className="space-y-2.5">
            {[
              {
                checked: understood,
                onChange: () => {
                  setUnderstood((value) => !value);
                  setError(null);
                },
                label:
                  "I confirm I have read the treatment information and aftercare guidance.",
              },
              {
                checked: consented,
                onChange: () => {
                  setConsented((value) => !value);
                  setError(null);
                },
                label:
                  "I give my informed consent to the treatment named above.",
              },
            ].map((item) => (
              <label
                key={item.label}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-[6px] border px-4 py-3.5 text-[0.8125rem] leading-relaxed transition-colors",
                  item.checked
                    ? "border-ink/25 bg-cream"
                    : "border-line bg-cream/50 hover:border-line-dark",
                )}
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={item.onChange}
                  className="sr-only"
                />
                <span
                  className={cn(
                    "mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-md border transition-colors",
                    item.checked
                      ? "border-ink bg-ink text-cream"
                      : "border-line-dark bg-ivory text-transparent",
                  )}
                  aria-hidden="true"
                >
                  <Check size={12} strokeWidth={2.4} />
                </span>
                <span className={item.checked ? "text-ink" : "text-muted"}>
                  {item.label}
                </span>
              </label>
            ))}
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-end justify-between gap-3">
              <label
                htmlFor={`signature-${patientId}`}
                className="field-label mb-0"
              >
                Signature
              </label>
              <span className="text-[0.6875rem] text-muted">
                Sign with mouse, finger or stylus
              </span>
            </div>
            <div
              className={cn(
                "relative h-44 overflow-hidden rounded-[6px] border bg-cream transition-colors sm:h-48",
                error && !hasInk
                  ? "border-clay/60"
                  : "border-line-dark focus-within:border-ink",
              )}
            >
              <span className="pointer-events-none absolute inset-x-4 bottom-3 border-b border-dashed border-line-dark" />
              <span className="pointer-events-none absolute bottom-5 left-4 text-[0.625rem] uppercase tracking-[0.16em] text-muted/60">
                Sign above the line
              </span>
              <SignatureCanvas
                ref={padRef}
                penColor="#1E1C1A"
                minWidth={1.2}
                maxWidth={2.6}
                velocityFilterWeight={0.72}
                clearOnResize={false}
                onBegin={() => {
                  setError(null);
                }}
                onEnd={() => {
                  const empty = padRef.current?.isEmpty() ?? true;
                  setHasInk(!empty);
                }}
                canvasProps={{
                  id: `signature-${patientId}`,
                  className: "signature-canvas",
                  "aria-label": `Signature pad for ${patientName}`,
                }}
              />
            </div>
            <p className="mt-2 text-[0.6875rem] leading-relaxed text-muted">
              Your signature is stored locally in this demo. In production, it
              would be encrypted and attached to your clinical record.
            </p>
          </div>

          {error ? (
            <p
              className="mt-3 rounded-[4px] border border-clay/25 bg-clay/8 px-3.5 py-2.5 text-xs text-clay"
              role="alert"
            >
              {error}
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={!canSave}
              className="btn btn-dark btn-sm flex-1"
            >
              <PenLine size={14} strokeWidth={1.8} />
              Save &amp; sign consent
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-outline btn-sm"
            >
              <Eraser size={14} strokeWidth={1.8} />
              Clear
            </button>
          </div>
          <p className="mt-3 text-[0.6875rem] text-muted">
            {canSave
              ? "Ready to save. You will see an instant confirmation."
              : "Complete both statements and add your signature to continue."}
          </p>
        </div>
      </div>
    </div>
  );
}
