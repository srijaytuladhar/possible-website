"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NepalMap } from "nepal-district-map";

const BLUE = "#00B2E2";
const SITE_BLUE = "#00B2E3";
const SITE_BLUE_RGB = "rgb(0,178,227)";
const PINK = "#ED2E84";

type SiteShape = {
  d: string;
  matrix: string;
  cx: number;
  cy: number;
  bw: number;
  bh: number;
};

type Frame = {
  viewBox: string;
  box: { left: number; top: number; width: number; height: number };
  vbW: number;
};

type HoverState = Frame &
  SiteShape & {
    name: string;
  };

export default function InteractivePresenceMap() {
  const [hover, setHover] = useState<HoverState | null>(null);
  const [frame, setFrame] = useState<Frame | null>(null);
  const [siteShapes, setSiteShapes] = useState<SiteShape[]>([]);
  const mapRef = useRef<HTMLDivElement>(null);
  // Map each rendered SVG path element directly to its geometry so we never grab the wrong path
  const elementShapeMapRef = useRef<WeakMap<Element, SiteShape>>(new WeakMap());

  // 12 Research & Implementation Sites
  const researchSites = useMemo(
    () => [
      "Achham",
      "Dolakha",
      "Kathmandu",
      "Bhaktapur",
      "Lalitpur",
      "Sarlahi",
      "Sunsari",
      "Mahottari",
      "Bara",
      "Surkhet",
      "Rupandehi",
      "Udayapur",
    ],
    []
  );

  const researchSitesSet = useMemo(
    () => new Set(researchSites.map((s) => s.toLowerCase())),
    [researchSites]
  );

  const mapData = useMemo(() => {
    const data: Record<string, { color: string; tooltip: string }> = {};
    researchSites.forEach((name) => {
      data[name] = { color: SITE_BLUE, tooltip: name };
    });
    return data;
  }, [researchSites]);

  const geometryOf = useCallback((el: SVGGraphicsElement) => {
    const svg = el.ownerSVGElement;
    const wrap = mapRef.current;
    const vb = svg?.viewBox?.baseVal;
    const svgCTM = svg?.getScreenCTM();
    const elCTM = el.getScreenCTM();
    if (!svg || !wrap || !vb || !vb.width || !svgCTM || !elCTM) return null;

    const d =
      el.tagName.toLowerCase() === "polygon"
        ? `M${el.getAttribute("points")}Z`
        : el.getAttribute("d");
    if (!d) return null;

    const m = svgCTM.inverse().multiply(elCTM);
    const b = el.getBBox();
    const lx = b.x + b.width / 2;
    const ly = b.y + b.height / 2;
    const wr = wrap.getBoundingClientRect();
    const sr = svg.getBoundingClientRect();

    return {
      shape: {
        d,
        matrix: `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`,
        cx: m.a * lx + m.c * ly + m.e,
        cy: m.b * lx + m.d * ly + m.f,
        bw: b.width * Math.abs(m.a),
        bh: b.height * Math.abs(m.d),
      },
      frame: {
        vbW: vb.width,
        viewBox: `${vb.x} ${vb.y} ${vb.width} ${vb.height}`,
        box: {
          left: sr.left - wr.left,
          top: sr.top - wr.top,
          width: sr.width,
          height: sr.height,
        },
      },
    };
  }, []);

  // Scan all 12 pink-bordered research-site paths and index their exact DOM nodes
  const scan = useCallback(() => {
    const wrap = mapRef.current;
    const svg = wrap?.querySelector("svg");
    if (!wrap || !svg) return;

    let nextFrame: Frame | null = null;
    const shapes: SiteShape[] = [];
    const weakMap = new WeakMap<Element, SiteShape>();

    svg.querySelectorAll<SVGGraphicsElement>("path, polygon").forEach((el) => {
      const fill = getComputedStyle(el).fill.replace(/\s+/g, "");
      if (fill !== SITE_BLUE_RGB) return;

      const geo = geometryOf(el);
      if (!geo) return;

      nextFrame = geo.frame;
      shapes.push(geo.shape);
      weakMap.set(el, geo.shape);
    });

    elementShapeMapRef.current = weakMap;
    if (nextFrame) {
      setFrame((prev) => (JSON.stringify(prev) === JSON.stringify(nextFrame) ? prev : nextFrame));
    }
    if (shapes.length) {
      setSiteShapes((prev) => (JSON.stringify(prev) === JSON.stringify(shapes) ? prev : shapes));
    }
  }, [geometryOf]);

  useEffect(() => {
    const wrap = mapRef.current;
    if (!wrap) return;

    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(scan);
    };

    schedule();
    const mo = new MutationObserver(schedule);
    mo.observe(wrap, { childList: true, subtree: true, attributes: true });
    const ro = new ResizeObserver(schedule);
    ro.observe(wrap);
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      ro.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [scan]);

  // Trigger popup ONLY when hovering a pink-bordered research site
  const handleDistrictHover = useCallback(
    (districtName: string | null) => {
      if (!districtName || !researchSitesSet.has(districtName.trim().toLowerCase()) || !frame) {
        setHover(null);
        return;
      }

      const wrap = mapRef.current;
      if (!wrap) return;

      // Find the exact hovered path currently under :hover inside the map
      const hoveredEls = wrap.querySelectorAll("path:hover, polygon:hover");
      let matchedShape: SiteShape | undefined;

      for (let i = hoveredEls.length - 1; i >= 0; i--) {
        const shape = elementShapeMapRef.current.get(hoveredEls[i]);
        if (shape) {
          matchedShape = shape;
          break;
        }
      }

      // Fallback: compute geometry directly from the hovered SITE_BLUE path if WeakMap missed
      if (!matchedShape) {
        for (let i = hoveredEls.length - 1; i >= 0; i--) {
          const el = hoveredEls[i] as SVGGraphicsElement;
          if (getComputedStyle(el).fill.replace(/\s+/g, "") === SITE_BLUE_RGB) {
            const geo = geometryOf(el);
            if (geo) {
              matchedShape = geo.shape;
              break;
            }
          }
        }
      }

      if (!matchedShape) {
        setHover(null);
        return;
      }

      setHover({
        name: districtName,
        ...frame,
        ...matchedShape,
      });
    },
    [frame, geometryOf, researchSitesSet]
  );

  // Scale factor around the district's true center (cx, cy) in viewBox space
  const scale = hover
    ? Math.min(Math.max((hover.vbW * 0.1) / Math.max(hover.bw, hover.bh, 1), 1.6), 4.2)
    : 1;

  // Label font size fitted cleanly to the zoomed district
  const fontSize = hover
    ? Math.max(
        Math.min(
          (hover.bw * scale * 0.85) / (hover.name.length * 0.62),
          hover.bh * scale * 0.5,
          hover.vbW * 0.028
        ),
        hover.vbW * 0.0095
      )
    : 0;

  return (
    <section className="py-20 bg-zinc-50 border-y border-zinc-100 px-6 sm:px-8 relative overflow-hidden">
      <style>{`
        @keyframes site-pop {
          from { opacity: 0.4; }
          to   { opacity: 1; }
        }
        @keyframes site-label {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>

      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.15] pointer-events-none" />

      <div className="mx-auto max-w-7xl relative z-10 flex flex-col items-center">
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="h2-section text-zinc-950 uppercase tracking-wide">
            Innovation and Implementation Sites
          </h2>
        </div>

        {/* Map Container Box */}
        <div className="w-full max-w-5xl bg-white p-6 sm:p-10 rounded-3xl border border-zinc-200/80 shadow-xs flex flex-col items-center justify-center relative">
          {/* North Direction Compass Sign */}
          <div className="absolute top-6 right-6 sm:top-8 sm:right-8 flex flex-col items-center select-none pointer-events-none z-20">
            <span className="text-xs font-black text-primary-pink tracking-widest mb-0.5">
              N
            </span>
            <svg
              className="w-5 h-6 text-primary-pink"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-label="North Arrow"
            >
              <path d="M12 2L4 20L12 16L20 20L12 2Z" />
            </svg>
          </div>

          <div
            ref={mapRef}
            className="w-full max-w-4xl flex items-center justify-center nepal-map-container relative"
            onMouseLeave={() => setHover(null)}
          >
            <NepalMap
              data={mapData}
              colorMode="flat"
              baseColor={BLUE}
              strokeColor="#ffffff"
              strokeWidth={1.5}
              hoverColor={BLUE}
              showLabels={false}
              showTooltip={false}
              onDistrictHover={handleDistrictHover}
              className="w-full h-auto select-none cursor-pointer"
              maxHeight="520px"
            />

            {/* Permanent pink borders on the 12 research sites */}
            {frame && siteShapes.length > 0 && (
              <svg
                className="absolute pointer-events-none"
                style={{
                  left: frame.box.left,
                  top: frame.box.top,
                  width: frame.box.width,
                  height: frame.box.height,
                  overflow: "visible",
                }}
                viewBox={frame.viewBox}
                aria-hidden="true"
              >
                {siteShapes.map((s, i) => (
                  <path
                    key={i}
                    d={s.d}
                    transform={s.matrix}
                    fill="none"
                    stroke={PINK}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>
            )}

            {/* Hovered pink-bordered research site: zoomed in place with its label */}
            {hover && (
              <svg
                className="absolute pointer-events-none"
                style={{
                  left: hover.box.left,
                  top: hover.box.top,
                  width: hover.box.width,
                  height: hover.box.height,
                  overflow: "visible",
                }}
                viewBox={hover.viewBox}
                aria-hidden="true"
              >
                <g
                  key={hover.name}
                  style={{ animation: "site-pop 200ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                >
                  {/* Scale around exact center (cx, cy) in SVG viewBox space so it never shifts */}
                  <g
                    transform={`translate(${hover.cx} ${hover.cy}) scale(${scale}) translate(${-hover.cx} ${-hover.cy})`}
                  >
                    <g transform={hover.matrix}>
                      <path
                        d={hover.d}
                        fill={PINK}
                        stroke="#ffffff"
                        strokeWidth={2}
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                        style={{
                          filter: `drop-shadow(0 0 3px ${PINK}) drop-shadow(0 4px 8px rgba(0,0,0,0.3))`,
                        }}
                      />
                    </g>
                  </g>

                  <text
                    x={hover.cx}
                    y={hover.cy}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={fontSize}
                    fontWeight={800}
                    fill="#ffffff"
                    stroke="rgba(0,0,0,0.45)"
                    strokeWidth={fontSize * 0.12}
                    paintOrder="stroke"
                    style={{
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                      animation: "site-label 220ms ease-out 60ms both",
                    }}
                  >
                    {hover.name}
                  </text>
                </g>
              </svg>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}