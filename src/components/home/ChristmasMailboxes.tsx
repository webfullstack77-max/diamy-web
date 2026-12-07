"use client";

import { useState, useEffect, useRef } from "react";

export interface QuickFastCatalogData {
  id: string;
  title: string;
  subtitle: string;
  pdfUrl: string;
  badge: string;
  order: number;
}

function buildCatalogSig(list: QuickFastCatalogData[]): string {
  return list
    .map((c) => `${c.id}|${c.title}|${c.subtitle}|${c.pdfUrl}|${c.badge}|${c.order}`)
    .join("||");
}

function MailboxGraphic({ isOpening }: { isOpening: boolean }) {
  return (
    <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex items-center justify-center">
      {/* Chispas doradas cuando se abre el buzón */}
      {isOpening && (
        <div className="pointer-events-none absolute inset-0 z-30">
          <span className="qf-sparkle absolute -top-2 left-3 text-base">✨</span>
          <span
            className="qf-sparkle absolute -top-3 right-2 text-sm"
            style={{ animationDelay: "0.08s" }}
          >
            ⭐
          </span>
          <span
            className="qf-sparkle absolute top-3 -left-2 text-xs"
            style={{ animationDelay: "0.14s" }}
          >
            ❄️
          </span>
          <span
            className="qf-sparkle absolute top-2 -right-2 text-base"
            style={{ animationDelay: "0.12s" }}
          >
            ✨
          </span>
        </div>
      )}

      {/* Carta / Catálogo PDF saliendo del buzón */}
      <div
        className={`pointer-events-none absolute z-20 transition-all duration-500 ease-out ${
          isOpening
            ? "-translate-y-7 scale-110 opacity-100"
            : "translate-y-1 scale-75 opacity-0 group-hover/mb:-translate-y-2 group-hover/mb:scale-90 group-hover/mb:opacity-95"
        }`}
      >
        <div className="w-11 h-12 rounded-md bg-gradient-to-b from-amber-50 to-amber-100 border-2 border-amber-400 shadow-[0_6px_18px_rgba(251,191,36,0.65)] flex flex-col items-center justify-center p-1">
          <span className="text-[9px] font-black tracking-tight text-red-700 leading-none">
            PDF
          </span>
          <div className="w-6 h-0.5 bg-emerald-600/60 rounded mt-1" />
          <div className="w-5 h-0.5 bg-red-500/60 rounded mt-0.5" />
          <span className="text-[10px] mt-0.5 leading-none">🎄</span>
        </div>
      </div>

      {/* SVG del Buzón Navideño */}
      <svg
        viewBox="0 0 110 110"
        className={`w-full h-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)] transition-transform duration-300 ${
          isOpening ? "scale-105" : "group-hover/mb:scale-105"
        }`}
        fill="none"
      >
        {/* Poste de madera / metal dorado */}
        <rect x="49" y="74" width="12" height="30" rx="3" fill="#78350f" />
        <rect x="51" y="74" width="4" height="30" fill="#92400e" opacity="0.6" />
        <rect x="43" y="99" width="24" height="6" rx="3" fill="#f8fafc" opacity="0.85" />

        {/* Banderita lateral que sube al abrir */}
        <g
          className="transition-transform duration-500 ease-out"
          style={{
            transformOrigin: "79px 56px",
            transform: isOpening ? "rotate(0deg)" : "rotate(38deg)",
          }}
        >
          <rect x="78" y="24" width="3.5" height="34" rx="1.5" fill="#fbbf24" />
          <path d="M81 24 L99 28 L99 39 L81 36 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
          <circle cx="79.5" cy="56" r="3.5" fill="#fde047" />
        </g>

        {/* Cuerpo principal del buzón (lado derecho profundidad) */}
        <path
          d="M32 32 C32 20, 44 16, 56 16 L76 16 C86 16, 92 24, 92 36 L92 74 L32 74 Z"
          fill="#b91c1c"
        />
        {/* Franja dorada navideña en el costado */}
        <path d="M52 50 L92 50 L92 55 L52 55 Z" fill="#fbbf24" opacity="0.85" />

        {/* Interior iluminado del buzón (visible cuando se abre la compuerta) */}
        <path
          d="M18 36 C18 22, 27 16, 37 16 C47 16, 56 22, 56 36 L56 74 L18 74 Z"
          fill={isOpening ? "#fef08a" : "#450a0a"}
          className="transition-colors duration-300"
        />

        {/* Borde metálico frontal */}
        <path
          d="M18 36 C18 22, 27 16, 37 16 C47 16, 56 22, 56 36 L56 74 L18 74 Z"
          stroke="#fbbf24"
          strokeWidth="2.5"
          fill="none"
        />

        {/* Compuerta frontal animada (se abate hacia abajo al abrir) */}
        <g
          className="transition-transform duration-500 ease-out"
          style={{
            transformOrigin: "37px 74px",
            transform: isOpening
              ? "scaleY(0.28) skewX(-12deg) translateY(8px)"
              : "scaleY(1)",
          }}
        >
          <path
            d="M19.5 36 C19.5 23.5, 27.5 17.5, 37 17.5 C46.5 17.5, 54.5 23.5, 54.5 36 L54.5 72.5 L19.5 72.5 Z"
            fill="#dc2626"
          />
          {/* Ranura de correo */}
          <rect x="26" y="34" width="22" height="4" rx="2" fill="#7f1d1d" />
          {/* Manija dorada */}
          <circle cx="37" cy="26" r="3" fill="#fde047" />
          {/* Estrella navideña en la puerta */}
          <text x="37" y="57" textAnchor="middle" fontSize="14">
            🎅
          </text>
        </g>

        {/* Gorrito de nieve encima del techo del buzón */}
        <path
          d="M20 26 C26 14, 48 12, 74 14 C86 15, 92 20, 93 26 C87 28, 82 23, 76 26 C70 29, 64 23, 56 26 C48 29, 42 23, 34 26 C28 28, 24 25, 20 26 Z"
          fill="#ffffff"
        />
        <path
          d="M25 22 C35 16, 55 15, 82 17"
          stroke="#bae6fd"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Detalle de muérdago en la esquina */}
        <ellipse cx="66" cy="72" rx="7" ry="3.5" fill="#15803d" transform="rotate(-18 66 72)" />
        <ellipse cx="76" cy="72" rx="7" ry="3.5" fill="#16a34a" transform="rotate(18 76 72)" />
        <circle cx="71" cy="72" r="2.8" fill="#ef4444" />
        <circle cx="68.5" cy="74.5" r="2.2" fill="#dc2626" />
        <circle cx="73.5" cy="74.5" r="2.2" fill="#b91c1c" />
      </svg>
    </div>
  );
}

export default function ChristmasMailboxes({
  initialCatalogs,
}: {
  initialCatalogs: QuickFastCatalogData[];
}) {
  const [liveCatalogs, setLiveCatalogs] = useState<QuickFastCatalogData[] | null>(null);
  const catalogs = liveCatalogs ?? initialCatalogs;
  const sigRef = useRef(buildCatalogSig(initialCatalogs));

  const [openingId, setOpeningId] = useState<string | null>(null);
  const [activeCatalog, setActiveCatalog] = useState<QuickFastCatalogData | null>(null);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-update en vivo para buzones PDF
  useEffect(() => {
    let active = true;

    const fetchLatest = async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const res = await fetch("/api/quick-fast/catalogs", { cache: "no-store" });
        if (!res.ok) return;
        const fresh: QuickFastCatalogData[] = await res.json();
        if (!active || !Array.isArray(fresh)) return;
        const nextSig = buildCatalogSig(fresh);
        if (nextSig !== sigRef.current) {
          sigRef.current = nextSig;
          setLiveCatalogs(fresh);
        }
      } catch {
        // silenciar errores de red
      }
    };

    const interval = setInterval(fetchLatest, 15_000);
    const onFocus = () => {
      if (document.visibilityState === "visible") fetchLatest();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);

    let channel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== "undefined") {
        channel = new BroadcastChannel("diamy-quick-fast");
        channel.onmessage = () => fetchLatest();
      }
    } catch {
      // ignorar
    }

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
      if (channel) channel.close();
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
    };
  }, []);

  // Escape para cerrar modal PDF
  useEffect(() => {
    if (!activeCatalog) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveCatalog(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeCatalog]);

  if (catalogs.length === 0) return null;

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

  const handleOpenMailbox = (cat: QuickFastCatalogData) => {
    if (openingId) return;
    setOpeningId(cat.id);
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    openTimerRef.current = setTimeout(() => {
      setOpeningId(null);
      setActiveCatalog(cat);
    }, 560);
  };

  const buildWaHref = (cat: QuickFastCatalogData) => {
    const msg = `Hola Diamy 🎄, acabo de ver el *${cat.title}* y me gustaría cotizar algunos modelos.`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <>
      <style>{`
        @keyframes qfSparklePop {
          0% { opacity: 0; transform: scale(0.3) translateY(8px); }
          50% { opacity: 1; transform: scale(1.25) translateY(-6px); }
          100% { opacity: 0; transform: scale(0.7) translateY(-16px); }
        }
        .qf-sparkle {
          animation: qfSparklePop 0.58s ease-out forwards;
        }
      `}</style>

      {/* SEPARADOR FESTIVO + BUZONES */}
      <div className="relative z-10 mt-6 pt-5 border-t border-amber-300/20">
        <div className="text-center mb-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <span>📬</span>
            <span>Abre nuestros Buzones Navideños y descarga los Catálogos PDF</span>
            <span>✨</span>
          </span>
        </div>

        <div className="flex flex-wrap items-stretch justify-center gap-4">
          {catalogs.map((cat) => {
            const isOpening = openingId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleOpenMailbox(cat)}
                className={`group/mb relative flex items-center gap-3.5 px-4 sm:px-5 py-3 rounded-2xl border text-left transition-all duration-300 cursor-pointer max-w-sm w-full sm:w-auto sm:min-w-[290px] ${
                  isOpening
                    ? "border-amber-300 bg-gradient-to-r from-red-900/70 via-amber-900/50 to-emerald-900/70 shadow-[0_0_32px_rgba(251,191,36,0.45)] scale-[1.02]"
                    : "border-amber-300/35 hover:border-amber-300/85 bg-gradient-to-r from-red-950/55 via-[#132d21]/75 to-emerald-950/55 hover:shadow-[0_10px_28px_rgba(251,191,36,0.22)] hover:-translate-y-0.5"
                }`}
              >
                <MailboxGraphic isOpening={isOpening} />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200">
                      {cat.badge || "🎄 PDF"}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-white group-hover/mb:text-amber-200 transition mt-1 leading-tight">
                    {cat.title}
                  </h3>
                  {cat.subtitle && (
                    <p className="text-xs text-emerald-100/75 line-clamp-1 mt-0.5">
                      {cat.subtitle}
                    </p>
                  )}
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-amber-300 group-hover/mb:translate-x-0.5 transition-transform">
                    <span>{isOpening ? "Abriendo buzón..." : "Abrir buzón y ver PDF"}</span>
                    <span className="material-symbol" style={{ fontSize: "15px" }}>
                      {isOpening ? "mark_email_read" : "arrow_forward"}
                    </span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* MODAL VISOR DE CATÁLOGO PDF */}
      {activeCatalog && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-5"
          onClick={() => setActiveCatalog(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Visor de ${activeCatalog.title}`}
        >
          <div
            className="relative w-full max-w-5xl h-[92vh] rounded-2xl border-2 border-amber-400/55 bg-gradient-to-b from-[#0d261c] to-[#081510] shadow-[0_0_60px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del Visor PDF */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-black/30">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-2xl shrink-0">📬</span>
                <div className="min-w-0">
                  <h3 className="font-serif text-base sm:text-lg font-bold text-white truncate">
                    {activeCatalog.title}
                  </h3>
                  {activeCatalog.subtitle && (
                    <p className="text-xs text-emerald-100/70 truncate">
                      {activeCatalog.subtitle}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <a
                  href={activeCatalog.pdfUrl}
                  download
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs sm:text-sm shadow transition"
                >
                  <span className="material-symbol" style={{ fontSize: "18px" }}>
                    download
                  </span>
                  <span>Descargar PDF</span>
                </a>

                <a
                  href={activeCatalog.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 font-semibold text-xs sm:text-sm transition"
                >
                  <span className="material-symbol" style={{ fontSize: "17px" }}>
                    open_in_new
                  </span>
                  <span className="hidden sm:inline">Abrir</span>
                </a>

                <a
                  href={buildWaHref(activeCatalog)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs sm:text-sm shadow transition"
                >
                  <span className="material-symbol" style={{ fontSize: "17px" }}>
                    chat
                  </span>
                  <span className="hidden sm:inline">Cotizar</span>
                </a>

                <button
                  type="button"
                  onClick={() => setActiveCatalog(null)}
                  aria-label="Cerrar catálogo"
                  className="w-9 h-9 rounded-full bg-black/60 hover:bg-red-600 text-white border border-white/20 flex items-center justify-center transition cursor-pointer"
                >
                  <span className="material-symbol" style={{ fontSize: "20px" }}>
                    close
                  </span>
                </button>
              </div>
            </div>

            {/* Visor PDF embebido */}
            <div className="flex-1 bg-zinc-900 relative overflow-hidden">
              <iframe
                src={`${activeCatalog.pdfUrl}#view=FitH`}
                title={activeCatalog.title}
                className="w-full h-full border-0"
              />
            </div>

            {/* Ayuda para celulares */}
            <div className="sm:hidden px-4 py-2.5 bg-black/50 border-t border-white/10 flex items-center justify-between gap-2 text-xs text-emerald-100/80">
              <span>¿No se deslizan todas las páginas?</span>
              <a
                href={activeCatalog.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-amber-300 underline shrink-0"
              >
                Abrir PDF completo
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
