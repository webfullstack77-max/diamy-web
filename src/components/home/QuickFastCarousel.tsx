"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import ChristmasMailboxes, {
  type QuickFastCatalogData,
} from "@/components/home/ChristmasMailboxes";

export interface QuickFastItemData {
  id: string;
  imageUrl: string;
  description: string;
  order: number;
}

const LIGHT_BULBS = [
  { x: 4, y: 12, color: "#fde047", glow: "rgba(253,224,71,0.85)", delay: "0s" },
  { x: 11, y: 18, color: "#ef4444", glow: "rgba(239,68,68,0.85)", delay: "0.4s" },
  { x: 18, y: 13, color: "#34d399", glow: "rgba(52,211,153,0.85)", delay: "0.8s" },
  { x: 25, y: 19, color: "#fde047", glow: "rgba(253,224,71,0.85)", delay: "0.2s" },
  { x: 32, y: 12, color: "#7dd3fc", glow: "rgba(125,211,252,0.85)", delay: "1.1s" },
  { x: 39, y: 18, color: "#ef4444", glow: "rgba(239,68,68,0.85)", delay: "0.6s" },
  { x: 46, y: 13, color: "#fde047", glow: "rgba(253,224,71,0.85)", delay: "0.9s" },
  { x: 54, y: 19, color: "#34d399", glow: "rgba(52,211,153,0.85)", delay: "0.3s" },
  { x: 61, y: 12, color: "#ef4444", glow: "rgba(239,68,68,0.85)", delay: "1.2s" },
  { x: 68, y: 18, color: "#fde047", glow: "rgba(253,224,71,0.85)", delay: "0.5s" },
  { x: 75, y: 13, color: "#7dd3fc", glow: "rgba(125,211,252,0.85)", delay: "1.0s" },
  { x: 82, y: 19, color: "#ef4444", glow: "rgba(239,68,68,0.85)", delay: "0.1s" },
  { x: 89, y: 13, color: "#34d399", glow: "rgba(52,211,153,0.85)", delay: "0.7s" },
  { x: 96, y: 17, color: "#fde047", glow: "rgba(253,224,71,0.85)", delay: "1.3s" },
];

// Umbral a partir del cual los ítems llenan el ancho completo y se usa loop duplicado sin repeticiones visibles
const INFINITE_DUPLICATE_THRESHOLD = 6;
const AUTO_UPDATE_INTERVAL_MS = 10_000; // Revisa cada 10s en vivo si hay fotos nuevas

function buildSignature(list: QuickFastItemData[]): string {
  return list
    .map((i) => `${i.id}|${i.imageUrl}|${i.description}|${i.order}`)
    .join("||");
}

export default function QuickFastCarousel({
  items: initialItems,
  catalogs = [],
}: {
  items: QuickFastItemData[];
  catalogs?: QuickFastCatalogData[];
}) {
  const [liveItems, setLiveItems] = useState<QuickFastItemData[] | null>(null);
  const items = liveItems ?? initialItems;
  const signatureRef = useRef<string>(buildSignature(initialItems));
  const trackRef = useRef<HTMLDivElement>(null);
  const [cursorGrabbing, setCursorGrabbing] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [marqueePaused, setMarqueePaused] = useState(false);

  const isDragging = useRef(false);
  const dragMoved = useRef(false);
  const startX = useRef(0);
  const scrollLeftStart = useRef(0);

  const pausedRef = useRef(false);
  const pauseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  const selectedIndex = selectedId ? items.findIndex((i) => i.id === selectedId) : -1;
  const selectedItem = selectedIndex >= 0 ? items[selectedIndex] : null;
  const useInfiniteDuplicate = items.length >= INFINITE_DUPLICATE_THRESHOLD;

  // Auto-update en vivo: consulta /api/quick-fast cada 10s + al volver a la pestaña + BroadcastChannel instantáneo
  useEffect(() => {
    let active = true;

    const fetchLatest = async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const res = await fetch("/api/quick-fast", { cache: "no-store" });
        if (!res.ok) return;
        const fresh: QuickFastItemData[] = await res.json();
        if (!active || !Array.isArray(fresh)) return;
        const nextSig = buildSignature(fresh);
        if (nextSig !== signatureRef.current) {
          signatureRef.current = nextSig;
          setLiveItems(fresh);
        }
      } catch {
        // silenciar errores transitorios de red
      }
    };

    const interval = setInterval(fetchLatest, AUTO_UPDATE_INTERVAL_MS);

    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        fetchLatest();
      }
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);

    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel("diamy-quick-fast");
        channel.onmessage = () => {
          fetchLatest();
        };
      }
    } catch {
      // navegadores sin BroadcastChannel
    }

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
      if (channel) channel.close();
    };
  }, []);

  const pauseAutoScroll = useCallback((ms = 3500) => {
    pausedRef.current = true;
    if (pauseTimer.current) clearTimeout(pauseTimer.current);
    pauseTimer.current = setTimeout(() => {
      pausedRef.current = false;
    }, ms);
  }, []);

  // Auto-scroll continuo infinito (cuando hay suficientes productos distintos)
  useEffect(() => {
    if (!useInfiniteDuplicate) return;
    const track = trackRef.current;
    if (!track) return;

    const SPEED = 0.65;
    const step = () => {
      if (!pausedRef.current && selectedId === null && track) {
        track.scrollLeft += SPEED;
        const half = track.scrollWidth / 2;
        if (half > 0 && track.scrollLeft >= half) {
          track.scrollLeft -= half;
        }
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [useInfiniteDuplicate, selectedId]);

  // Drag con mouse y touch (cuando está en modo carrusel completo)
  useEffect(() => {
    if (!useInfiniteDuplicate) return;
    const track = trackRef.current;
    if (!track) return;

    const startDrag = (clientX: number) => {
      isDragging.current = true;
      dragMoved.current = false;
      startX.current = clientX;
      scrollLeftStart.current = track.scrollLeft;
      pauseAutoScroll(7000);
      setCursorGrabbing(true);
    };

    const moveDrag = (clientX: number) => {
      if (!isDragging.current) return;
      const walk = (clientX - startX.current) * 1.25;
      if (Math.abs(walk) > 5) dragMoved.current = true;
      let next = scrollLeftStart.current - walk;
      const half = track.scrollWidth / 2;
      if (half > 0) {
        if (next < 0) next += half;
        else if (next >= half) next -= half;
      }
      track.scrollLeft = next;
    };

    const endDrag = () => {
      isDragging.current = false;
      setCursorGrabbing(false);
    };

    const onMouseDown = (e: MouseEvent) => startDrag(e.clientX);
    const onMouseMove = (e: MouseEvent) => {
      if (isDragging.current) {
        e.preventDefault();
        moveDrag(e.clientX);
      }
    };
    const onMouseUp = () => endDrag();
    const onMouseLeave = () => endDrag();
    const onMouseEnter = () => pauseAutoScroll(60000);
    const onMouseOut = () => {
      if (!isDragging.current) pausedRef.current = false;
    };

    const onTouchStart = (e: TouchEvent) => startDrag(e.touches[0].clientX);
    const onTouchMove = (e: TouchEvent) => {
      if (isDragging.current) moveDrag(e.touches[0].clientX);
    };
    const onTouchEnd = () => endDrag();

    track.addEventListener("mousedown", onMouseDown);
    track.addEventListener("mousemove", onMouseMove, { passive: false });
    track.addEventListener("mouseup", onMouseUp);
    track.addEventListener("mouseleave", onMouseLeave);
    track.addEventListener("mouseenter", onMouseEnter);
    track.addEventListener("mouseout", onMouseOut);
    track.addEventListener("touchstart", onTouchStart, { passive: true });
    track.addEventListener("touchmove", onTouchMove, { passive: true });
    track.addEventListener("touchend", onTouchEnd);

    return () => {
      track.removeEventListener("mousedown", onMouseDown);
      track.removeEventListener("mousemove", onMouseMove);
      track.removeEventListener("mouseup", onMouseUp);
      track.removeEventListener("mouseleave", onMouseLeave);
      track.removeEventListener("mouseenter", onMouseEnter);
      track.removeEventListener("mouseout", onMouseOut);
      track.removeEventListener("touchstart", onTouchStart);
      track.removeEventListener("touchmove", onTouchMove);
      track.removeEventListener("touchend", onTouchEnd);
    };
  }, [useInfiniteDuplicate, pauseAutoScroll]);

  // Teclado en Lightbox (Escape, flechas)
  useEffect(() => {
    if (!selectedId || items.length === 0) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedId(null);
      } else if (e.key === "ArrowRight") {
        setSelectedId((prev) => {
          const idx = items.findIndex((i) => i.id === prev);
          if (idx === -1) return null;
          return items[(idx + 1) % items.length].id;
        });
      } else if (e.key === "ArrowLeft") {
        setSelectedId((prev) => {
          const idx = items.findIndex((i) => i.id === prev);
          if (idx === -1) return null;
          return items[(idx - 1 + items.length) % items.length].id;
        });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedId, items]);

  const scrollByDir = (dir: "left" | "right") => {
    if (!trackRef.current) return;
    pauseAutoScroll(4500);
    trackRef.current.scrollBy({
      left: dir === "right" ? 300 : -300,
      behavior: "smooth",
    });
  };

  if (items.length === 0 && catalogs.length === 0) return null;

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://diamylasercut.com.mx").replace(/\/$/, "");

  const buildWhatsAppHref = (item: QuickFastItemData) => {
    const fullImageUrl = item.imageUrl.startsWith("http")
      ? item.imageUrl
      : `${siteUrl}${item.imageUrl}`;
    const descLine = item.description ? `\n\n📌 "${item.description}"` : "";
    const msg = `Hola Diamy 🎄, me interesa este artículo de *Artículos Navideños Diamy*:${descLine}\n\n🖼️ Foto: ${fullImageUrl}\n\n¿Me pasas cotización y tu catálogo navideño?`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
  };

  const renderCard = (item: QuickFastItemData, _originalIndex: number, key: string) => (
    <div
      key={key}
      onClick={() => {
        if (!dragMoved.current) {
          setSelectedId(item.id);
        }
        dragMoved.current = false;
      }}
      className="group/card shrink-0 w-48 sm:w-56 rounded-2xl overflow-hidden border border-amber-300/25 hover:border-amber-300/75 bg-white/[0.06] backdrop-blur-sm hover:shadow-[0_10px_28px_rgba(251,191,36,0.22)] hover:-translate-y-1 transition-all duration-300 flex flex-col cursor-pointer"
    >
      {/* Imagen */}
      <div className="relative w-full aspect-[4/5] bg-black/30 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.imageUrl}
          alt={item.description || "Artículo Navideño Diamy"}
          className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-500"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        {/* Badge sutil de zoom */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition flex items-center justify-center">
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-black/75 border border-amber-300/50 text-amber-200 text-xs font-semibold shadow-lg">
            <span className="material-symbol" style={{ fontSize: "16px" }}>
              zoom_in
            </span>
            Ver en grande
          </span>
        </div>
      </div>

      {/* Descripción breve */}
      <div className="p-3 flex flex-col flex-1 justify-between gap-1.5">
        <p className="text-xs sm:text-sm font-medium text-white/95 line-clamp-2 leading-snug">
          {item.description || "Artículo navideño disponible"}
        </p>
        <span className="text-[11px] text-amber-300/90 font-semibold flex items-center gap-1">
          <span>Toca para ampliar</span>
          <span className="material-symbol" style={{ fontSize: "13px" }}>
            open_in_full
          </span>
        </span>
      </div>
    </div>
  );

  // Duración proporcional al número de tarjetas cuando NO se duplica (1-5 fotos)
  const singleMarqueeDuration = Math.max(12, 10 + items.length * 3);

  return (
    <section className="relative z-10 py-8 px-4 sm:px-6 lg:px-12">
      <style>{`
        @keyframes qfBulbTwinkle {
          0%, 100% { opacity: 0.45; transform: scale(0.88); }
          50% { opacity: 1; transform: scale(1.18); }
        }
        @keyframes qfSnowTwinkle {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.7; }
        }
        @keyframes qfSinglePass {
          0% { transform: translate3d(100cqw, 0, 0); }
          100% { transform: translate3d(-100%, 0, 0); }
        }
        .qf-bulb {
          animation: qfBulbTwinkle 2.2s ease-in-out infinite;
          transform-origin: center;
        }
        .qf-single-viewport {
          container-type: inline-size;
          overflow: hidden;
        }
        .qf-single-strip {
          display: inline-flex;
          gap: 1rem;
          will-change: transform;
          animation-name: qfSinglePass;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
      `}</style>

      <div className="max-w-7xl mx-auto">
        {/* MARCO NAVIDEÑO EXTERIOR */}
        <div className="relative rounded-[28px] p-[3px] bg-gradient-to-r from-red-600 via-amber-400 via-50% to-emerald-500 shadow-[0_18px_50px_rgba(16,185,129,0.2),0_0_32px_rgba(220,38,38,0.18)]">
          {/* CONTENEDOR INTERIOR NOCHE DE NAVIDAD */}
          <div className="relative rounded-[25px] bg-gradient-to-br from-[#071f16] via-[#0d2b1f] to-[#230b10] overflow-hidden pt-10 pb-8 px-4 sm:px-8">
            {/* Fondo sutil de brillos navideños */}
            <div
              className="pointer-events-none absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 15% 20%, rgba(251,191,36,0.22), transparent 38%), radial-gradient(circle at 85% 25%, rgba(220,38,38,0.25), transparent 40%), radial-gradient(circle at 50% 90%, rgba(16,185,129,0.24), transparent 45%)",
              }}
            />

            {/* GUIRNALDA DE LUCECITAS LED NAVIDEÑAS */}
            <div className="pointer-events-none absolute top-0 left-0 right-0 h-10 z-20 overflow-hidden">
              <svg
                className="w-full h-10"
                viewBox="0 0 1000 40"
                preserveAspectRatio="none"
                fill="none"
              >
                <path
                  d="M0,4 Q70,22 140,8 T280,10 T420,10 T560,10 T700,10 T840,10 T1000,6"
                  stroke="#064e3b"
                  strokeWidth="2.5"
                />
                <path
                  d="M0,4 Q70,22 140,8 T280,10 T420,10 T560,10 T700,10 T840,10 T1000,6"
                  stroke="#fbbf24"
                  strokeWidth="0.7"
                  strokeOpacity="0.45"
                />
              </svg>

              {LIGHT_BULBS.map((bulb, i) => (
                <span
                  key={i}
                  className="qf-bulb absolute rounded-full"
                  style={{
                    left: `${bulb.x}%`,
                    top: `${bulb.y}px`,
                    width: "9px",
                    height: "9px",
                    backgroundColor: bulb.color,
                    boxShadow: `0 0 10px 3px ${bulb.glow}`,
                    animationDelay: bulb.delay,
                  }}
                />
              ))}
            </div>

            {/* ESQUINA SUPERIOR IZQUIERDA: RAMAS DE PINO Y MUÉRDAGO */}
            <svg
              className="pointer-events-none absolute top-0 left-0 w-24 h-24 sm:w-32 sm:h-32 z-10 opacity-90"
              viewBox="0 0 120 120"
              fill="none"
            >
              <path d="M-4,-4 Q42,18 76,6 Q56,36 22,52 Q4,60 -4,60 Z" fill="#14532d" />
              <path d="M-4,-4 Q22,34 52,40 Q32,62 6,72 Z" fill="#166534" />
              <path d="M-4,-4 Q48,8 84,26 Q60,46 28,50 Z" fill="#15803d" opacity="0.85" />
              <circle cx="26" cy="24" r="5" fill="#dc2626" />
              <circle cx="35" cy="20" r="4.5" fill="#ef4444" />
              <circle cx="31" cy="30" r="4.5" fill="#b91c1c" />
              <circle cx="24.5" cy="22.5" r="1.3" fill="#ffffff" opacity="0.7" />
              <circle cx="33.5" cy="18.5" r="1.2" fill="#ffffff" opacity="0.7" />
              <line x1="62" y1="18" x2="62" y2="38" stroke="#fbbf24" strokeWidth="1.2" />
              <circle cx="62" cy="46" r="8" fill="#f59e0b" />
              <ellipse cx="59.5" cy="43.5" rx="2.5" ry="3.5" fill="#fef3c7" opacity="0.7" transform="rotate(-25 59.5 43.5)" />
            </svg>

            {/* ESQUINA SUPERIOR DERECHA: RAMAS DE PINO Y ESFERA ROJA */}
            <svg
              className="pointer-events-none absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 z-10 opacity-90 scale-x-[-1]"
              viewBox="0 0 120 120"
              fill="none"
            >
              <path d="M-4,-4 Q42,18 76,6 Q56,36 22,52 Q4,60 -4,60 Z" fill="#14532d" />
              <path d="M-4,-4 Q22,34 52,40 Q32,62 6,72 Z" fill="#166534" />
              <path d="M-4,-4 Q48,8 84,26 Q60,46 28,50 Z" fill="#15803d" opacity="0.85" />
              <circle cx="26" cy="24" r="5" fill="#fbbf24" />
              <circle cx="35" cy="20" r="4.5" fill="#fde047" />
              <circle cx="31" cy="30" r="4.5" fill="#d97706" />
              <line x1="62" y1="18" x2="62" y2="38" stroke="#fbbf24" strokeWidth="1.2" />
              <circle cx="62" cy="46" r="8" fill="#dc2626" />
              <ellipse cx="59.5" cy="43.5" rx="2.5" ry="3.5" fill="#fecaca" opacity="0.65" transform="rotate(-25 59.5 43.5)" />
            </svg>

            {/* Copos decorativos */}
            <span
              className="pointer-events-none absolute bottom-3 left-4 text-cyan-200/40 text-lg select-none"
              style={{ animation: "qfSnowTwinkle 3.5s ease-in-out infinite" }}
            >
              ❄️
            </span>
            <span
              className="pointer-events-none absolute bottom-3 right-4 text-cyan-200/40 text-lg select-none"
              style={{ animation: "qfSnowTwinkle 4s ease-in-out infinite 1.2s" }}
            >
              ❄️
            </span>

            {/* ENCABEZADO FESTIVO */}
            <div className="relative z-10 text-center mb-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-600/25 border border-amber-300/40 text-amber-200 text-xs font-bold tracking-wide uppercase mb-2.5 shadow-sm">
                <span>🎄</span>
                <span>Especial Temporada Navideña</span>
                <span>✨</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-white drop-shadow">
                Artículos Navideños <span className="text-amber-300">Diamy</span>
              </h2>
              <p className="text-emerald-100/85 text-xs sm:text-sm mt-1.5 max-w-xl mx-auto">
                Cotizar por WhatsApp, pide tu catálogo
              </p>
            </div>

            {/* CARRUSEL */}
            {items.length > 0 && (useInfiniteDuplicate ? (
              /* Modo completo (6+ fotos): loop infinito continuo con arrastre y flechas */
              <div className="relative z-10 group/qf">
                <button
                  type="button"
                  onClick={() => scrollByDir("left")}
                  aria-label="Desplazar a la izquierda"
                  className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 z-20 w-10 h-10 rounded-full bg-[#0c2419]/90 text-amber-200 border border-amber-300/40 shadow-lg items-center justify-center opacity-0 group-hover/qf:opacity-100 transition hover:bg-amber-400 hover:text-zinc-950"
                >
                  <span className="material-symbol" style={{ fontSize: "22px" }}>
                    chevron_left
                  </span>
                </button>

                <div
                  ref={trackRef}
                  className={`flex gap-4 overflow-x-auto pb-2 pt-1 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                    cursorGrabbing ? "cursor-grabbing" : "cursor-grab"
                  }`}
                >
                  {[...items, ...items].map((item, idx) =>
                    renderCard(item, idx % items.length, `${item.id}-${idx}`)
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => scrollByDir("right")}
                  aria-label="Desplazar a la derecha"
                  className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 z-20 w-10 h-10 rounded-full bg-[#0c2419]/90 text-amber-200 border border-amber-300/40 shadow-lg items-center justify-center opacity-0 group-hover/qf:opacity-100 transition hover:bg-amber-400 hover:text-zinc-950"
                >
                  <span className="material-symbol" style={{ fontSize: "22px" }}>
                    chevron_right
                  </span>
                </button>
              </div>
            ) : (
              /* Modo 1 a 5 fotos: NO repite imágenes, hace scroll continuo con las fotos reales */
              <div
                className="relative z-10 qf-single-viewport pb-2 pt-1"
                onMouseEnter={() => setMarqueePaused(true)}
                onMouseLeave={() => setMarqueePaused(false)}
                onTouchStart={() => setMarqueePaused(true)}
                onTouchEnd={() => setMarqueePaused(false)}
              >
                <div
                  className="qf-single-strip"
                  style={{
                    animationDuration: `${singleMarqueeDuration}s`,
                    animationDelay: `-${Math.round(singleMarqueeDuration * 0.4)}s`,
                    animationPlayState:
                      marqueePaused || selectedId !== null ? "paused" : "running",
                  }}
                >
                  {items.map((item, idx) => renderCard(item, idx, item.id))}
                </div>
              </div>
            ))}

            {/* BUZONES NAVIDEÑOS DE CATÁLOGOS PDF */}
            <ChristmasMailboxes initialCatalogs={catalogs} />
          </div>
        </div>
      </div>

      {/* LIGHTBOX: IMAGEN EN GRANDE + DESCRIPCIÓN + PEDIR POR WHATSAPP + X */}
      {selectedItem && selectedIndex >= 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={() => setSelectedId(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Vista ampliada de artículo navideño"
        >
          <div
            className="relative max-w-3xl w-full rounded-2xl border-2 border-amber-400/50 bg-gradient-to-b from-[#0d261c] to-[#081510] shadow-[0_0_60px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Botón X grande y claro para cerrar */}
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Cerrar imagen"
              className="absolute top-3 right-3 z-30 w-10 h-10 rounded-full bg-black/75 hover:bg-red-600 text-white border border-white/25 flex items-center justify-center transition shadow-lg cursor-pointer"
            >
              <span className="material-symbol" style={{ fontSize: "22px" }}>
                close
              </span>
            </button>

            {/* Contador */}
            {items.length > 1 && (
              <div className="absolute top-3 left-3 z-30 px-3 py-1 rounded-full bg-black/70 border border-white/15 text-amber-200 text-xs font-semibold">
                🎄 {selectedIndex + 1} / {items.length}
              </div>
            )}

            {/* Zona de imagen con proporciones naturales */}
            <div className="relative bg-black/50 flex items-center justify-center p-3 sm:p-5 min-h-[260px]">
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedId(
                      items[(selectedIndex - 1 + items.length) % items.length].id
                    )
                  }
                  aria-label="Imagen anterior"
                  className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/70 hover:bg-amber-400 hover:text-zinc-950 text-white border border-white/20 flex items-center justify-center transition"
                >
                  <span className="material-symbol" style={{ fontSize: "24px" }}>
                    chevron_left
                  </span>
                </button>
              )}

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedItem.imageUrl}
                alt={selectedItem.description || "Artículo Navideño Diamy"}
                className="max-h-[62vh] max-w-full w-auto h-auto object-contain rounded-xl shadow-2xl"
              />

              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedId(items[(selectedIndex + 1) % items.length].id)
                  }
                  aria-label="Imagen siguiente"
                  className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/70 hover:bg-amber-400 hover:text-zinc-950 text-white border border-white/20 flex items-center justify-center transition"
                >
                  <span className="material-symbol" style={{ fontSize: "24px" }}>
                    chevron_right
                  </span>
                </button>
              )}
            </div>

            {/* Footer con descripción + botón Pedir por WhatsApp */}
            <div className="p-4 sm:p-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                  🎄 Artículos Navideños Diamy
                </span>
                <p className="text-white text-sm sm:text-base font-medium whitespace-pre-line leading-relaxed">
                  {selectedItem.description || "Cotizar por WhatsApp, pide tu catálogo."}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={buildWhatsAppHref(selectedItem)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.031 2C6.504 2 2.008 6.496 2.008 12.023c0 1.766.462 3.49 1.339 5.012L2 22l5.098-1.337a9.978 9.978 0 0 0 4.933 1.301h.004c5.526 0 10.022-4.496 10.023-10.023A9.96 9.96 0 0 0 19.12 4.93 9.95 9.95 0 0 0 12.031 2zm5.875 14.23c-.248.698-1.448 1.334-2.012 1.416-.519.077-1.192.11-1.924-.122-.443-.14-1.012-.328-1.74-.643-3.063-1.323-5.063-4.404-5.215-4.607-.153-.203-1.245-1.656-1.245-3.16 0-1.503.786-2.242 1.066-2.548.279-.306.61-.383.813-.383.203 0 .406.002.584.011.187.009.439-.071.686.523.254.611.864 2.114.94 2.267.076.153.127.331.025.534-.102.203-.153.331-.305.509-.153.178-.321.398-.458.534-.153.153-.312.319-.134.624.178.306.791 1.305 1.698 2.114 1.167 1.041 2.151 1.363 2.456 1.516.306.153.484.127.662-.076.178-.203.763-.891.966-1.197.203-.306.406-.255.686-.153.28.102 1.78.839 2.085.992.306.153.509.229.585.356.076.127.076.738-.172 1.436z" />
                  </svg>
                  <span>Pedir por WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
