import { useEffect, useRef, useState } from "react";
import { Camera, Loader2, ScanBarcode } from "lucide-react";
import { DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { cleanBarcode } from "@/lib/discover";
import { lookupBarcode } from "@/lib/foods.functions";
import type { FoodRecord } from "@/lib/nutrition";

type Detector = { detect: (src: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type DetectorCtor = new (opts: { formats: string[] }) => Detector;

/** Look up a packaged product in Open Food Facts by barcode — camera where supported, typing everywhere. */
export function BarcodeSheet({ onFound }: { onFound: (food: FoodRecord) => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [camOn, setCamOn] = useState(false);
  const [camSupported, setCamSupported] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setCamSupported(typeof window !== "undefined" && "BarcodeDetector" in window && !!navigator.mediaDevices?.getUserMedia);
  }, []);

  async function lookup(raw: string) {
    const clean = cleanBarcode(raw);
    if (!clean) {
      setError("Barcodes are 8 to 14 digits. Check the number under the stripes.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const r = await lookupBarcode({ data: { code: clean } });
      if (r.error) setError(r.error);
      else if (!r.food) setError("This product isn't in Open Food Facts yet. Try searching for it by name.");
      else onFound(r.food);
    } catch {
      setError("Couldn't reach Open Food Facts. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!camOn) return;
    let stream: MediaStream | null = null;
    let stopped = false;
    let timer = 0;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (stopped || !videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        const Ctor = (window as unknown as { BarcodeDetector: DetectorCtor }).BarcodeDetector;
        const detector = new Ctor({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
        const tick = async () => {
          if (stopped || !videoRef.current) return;
          try {
            const found = await detector.detect(videoRef.current);
            const value = found[0]?.rawValue;
            if (value) {
              setCode(value);
              setCamOn(false);
              lookup(value);
              return;
            }
          } catch {
            /* keep trying */
          }
          timer = window.setTimeout(tick, 350);
        };
        tick();
      } catch {
        setError("Camera access was blocked. You can type the number instead.");
        setCamOn(false);
      }
    })();
    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camOn]);

  return (
    <div className="px-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-3 sm:px-6">
      <DrawerTitle className="text-heading">Scan a barcode</DrawerTitle>
      <DrawerDescription className="mt-1 text-sm text-muted-foreground">
        For packaged foods. Product data from Open Food Facts.
      </DrawerDescription>

      {camOn ? (
        <div className="relative mt-5 aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-foreground">
          <video ref={videoRef} muted playsInline className="h-full w-full object-cover" />
          <span className="pointer-events-none absolute inset-x-8 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-coral shadow-float" />
          <button
            type="button"
            onClick={() => setCamOn(false)}
            className="press absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-card px-4 py-2 text-sm font-semibold"
          >
            Stop camera
          </button>
        </div>
      ) : (
        camSupported && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setCamOn(true);
            }}
            className="press mt-5 flex w-full items-center justify-center gap-2 rounded-[1.5rem] border-2 border-dashed border-foreground/15 bg-card/70 py-8 text-sm font-semibold"
          >
            <Camera className="size-5" /> Use camera
          </button>
        )
      )}

      <form
        className="mt-5"
        onSubmit={(e) => {
          e.preventDefault();
          lookup(code);
        }}
      >
        <label htmlFor="barcode" className="text-sm font-semibold">
          {camSupported ? "Or type the number" : "Type the barcode number"}
        </label>
        <div className="mt-2 flex gap-2">
          <Input
            id="barcode"
            inputMode="numeric"
            autoComplete="off"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. 5000159484695"
            className="h-12 flex-1 rounded-2xl text-base tabular-nums"
          />
          <button
            type="submit"
            disabled={busy || code.trim().length === 0}
            className="press inline-flex items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <ScanBarcode className="size-4" />}
            Find
          </button>
        </div>
      </form>
      {error && <p className="mt-3 rounded-2xl bg-peach/70 px-4 py-3 text-sm">{error}</p>}
    </div>
  );
}
