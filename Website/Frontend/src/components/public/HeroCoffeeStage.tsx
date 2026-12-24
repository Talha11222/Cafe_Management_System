import { Component, Suspense, lazy, useEffect, useState, type ReactNode } from "react";
import { Sparkles } from "lucide-react";

import coffeeHero from "../../assets/images/coffee-hero.png";
import type { CameraPreset } from "./CoffeeStageCanvas";

const LazyCoffeeCanvas = lazy(() => import("./CoffeeStageCanvas"));

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const PRESETS: { id: CameraPreset; label: string }[] = [
  { id: "pour", label: "Espresso Pour" },
  { id: "latte", label: "Latte Art" },
  { id: "orbit", label: "Roast Orbit" },
];

function StaticCoffeeFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[2rem] border border-[#33251E] bg-[#140E0B]">
      <img
        src={coffeeHero}
        alt="BODRON Signature Espresso & Latte Art"
        className="h-full w-full object-cover opacity-90"
        fetchPriority="high"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0D0907] via-transparent to-[#0D0907]/30" />
    </div>
  );
}

export default function HeroCoffeeStage() {
  const [preset, setPreset] = useState<CameraPreset>("pour");
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return (
    <div className="relative h-[400px] w-full sm:h-[460px] lg:h-[520px]">
      {/* Warm Radial Glow Behind Cup */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(221,160,94,0.24),rgba(201,138,75,0.06)_52%,transparent_72%)] blur-2xl"
      />

      <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-[#33251E] bg-[#140E0B]/80 shadow-[0_32px_80px_rgba(0,0,0,0.65)]">
        {reducedMotion ? (
          <StaticCoffeeFallback />
        ) : (
          <WebGLErrorBoundary fallback={<StaticCoffeeFallback />}>
            <Suspense fallback={<StaticCoffeeFallback />}>
              <LazyCoffeeCanvas preset={preset} />
            </Suspense>
          </WebGLErrorBoundary>
        )}

        {/* Top-left Roastery Badge */}
        <div className="pointer-events-none absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-[#33251E] bg-[#0D0907]/80 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#DDA05E] backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5" />
          <span>9-Bar Single Origin</span>
        </div>

        {/* Camera Angle Presets */}
        {!reducedMotion && (
          <div
            role="group"
            aria-label="3D camera angle presets"
            className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-[#33251E] bg-[#0D0907]/85 p-1.5 backdrop-blur-md"
          >
            {PRESETS.map((item) => {
              const active = preset === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreset(item.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] text-[#0D0907]"
                      : "text-[#B5A496] hover:text-[#F5EFEA]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
