"use client";

export default function ChristmasFloating() {
  return (
    <div
      id="christmas-decorations-root"
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none select-none overflow-hidden z-40"
      style={{ isolation: "isolate" }}
    >
      <style>{`
        /* ========================================================= */
        /* NAVIDAD FLOATING MOTIFS - DIAMY LASER CUT & TEXTIL         */
        /* 100% Pointer-Events None - Cero impacto en el layout      */
        /* ========================================================= */

        /* 1. Caída suave de copos de nieve con vaivén */
        @keyframes snowfallDrift {
          0% {
            transform: translate3d(0, -10vh, 0) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: var(--snow-opacity, 0.8);
          }
          50% {
            transform: translate3d(var(--snow-drift, 25px), 52vh, 0) rotate(180deg);
          }
          90% {
            opacity: var(--snow-opacity, 0.8);
          }
          100% {
            transform: translate3d(calc(var(--snow-drift, 25px) * -0.6), 108vh, 0) rotate(360deg);
            opacity: 0;
          }
        }

        /* 2. Vuelo mágico de Santa Claus y sus renos */
        @keyframes santaFlightAcross {
          0% {
            transform: translate3d(-25vw, 18vh, 0) rotate(-6deg) scale(0.85);
            opacity: 0;
          }
          5% {
            opacity: 0.95;
          }
          45% {
            transform: translate3d(45vw, 11vh, 0) rotate(-3deg) scale(1.02);
            opacity: 0.95;
          }
          90% {
            opacity: 0.95;
          }
          100% {
            transform: translate3d(120vw, 4vh, 0) rotate(2deg) scale(0.9);
            opacity: 0;
          }
        }

        /* 3. Balanceo sutil de esferas / campanas navideñas */
        @keyframes baubleSwing {
          0%, 100% {
            transform: rotate(-3.5deg);
          }
          50% {
            transform: rotate(3.5deg);
          }
        }

        /* 4. Destello de polvo de estrellas mágicas */
        @keyframes starTwinkle {
          0%, 100% {
            opacity: 0.2;
            transform: scale(0.75);
          }
          50% {
            opacity: 1;
            transform: scale(1.2);
            filter: drop-shadow(0 0 6px rgba(255, 220, 100, 0.85));
          }
        }

        .xmas-floating-item {
          position: absolute;
          pointer-events: none;
          user-select: none;
          will-change: transform, opacity;
        }

        .xmas-bauble-pendulum {
          transform-origin: 50% 0%;
          animation: baubleSwing 3.8s ease-in-out infinite;
        }

        .xmas-bauble-pendulum-alt {
          transform-origin: 50% 0%;
          animation: baubleSwing 4.5s ease-in-out infinite reverse;
        }

        .xmas-snowflake {
          color: #ffffff;
          filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.25)) drop-shadow(0 0 6px rgba(186, 230, 253, 0.65));
        }

        /* Dispositivos móviles: aligerar copos y ocultar elementos grandes */
        @media (max-width: 640px) {
          .xmas-desktop-only {
            display: none !important;
          }
          .xmas-garland-corner {
            width: 80px !important;
            height: 80px !important;
            opacity: 0.6 !important;
          }
        }

        /* Respeto a accesibilidad para usuarios con reducción de movimiento */
        @media (prefers-reduced-motion: reduce) {
          .xmas-floating-item, .xmas-bauble-pendulum, .xmas-bauble-pendulum-alt {
            animation: none !important;
            display: none !important;
          }
        }
      `}</style>

      {/* ============================================================ */}
      {/* 1. GUIRNALDA DE PINO & ESFERA EN ESQUINA SUPERIOR IZQUIERDA  */}
      {/* ============================================================ */}
      <div className="absolute top-16 left-0 pointer-events-none z-10 xmas-garland-corner">
        <svg className="w-28 h-28" viewBox="0 0 110 110" fill="none">
          {/* Ramas de pino */}
          <path d="M-5,-5 Q35,15 65,5 Q50,30 20,45 Q5,55 -5,55 Z" fill="#14532d" opacity="0.9" />
          <path d="M-5,-5 Q20,30 45,35 Q30,55 5,65 Z" fill="#166534" opacity="0.85" />
          <path d="M-5,-5 Q40,5 75,25 Q55,45 25,50 Z" fill="#15803d" opacity="0.75" />
          {/* Piñitas de pino */}
          <ellipse cx="28" cy="22" rx="4.5" ry="6.5" fill="#78350f" transform="rotate(25 28 22)" />
          {/* Hilo de la esfera */}
          <line x1="48" y1="28" x2="48" y2="52" stroke="#fbbf24" strokeWidth="1" strokeDasharray="1.5 1" opacity="0.7" />
          {/* Esfera navideña roja brillante balanceándose */}
          <g className="xmas-bauble-pendulum" style={{ transformOrigin: "48px 28px" }}>
            <line x1="48" y1="28" x2="48" y2="52" stroke="#d97706" strokeWidth="1" />
            <rect x="46" y="50" width="4" height="3" rx="1" fill="#f59e0b" />
            <circle cx="48" cy="62" r="9" fill="#dc2626" />
            <circle cx="48" cy="62" r="9" fill="url(#redGlowGrad)" />
            {/* Brillo de la esfera */}
            <ellipse cx="45" cy="59" rx="3" ry="4" fill="#ffffff" opacity="0.55" transform="rotate(-30 45 59)" />
            <circle cx="51" cy="65" r="1" fill="#ffffff" opacity="0.4" />
          </g>
          <defs>
            <radialGradient id="redGlowGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8" />
              <stop offset="70%" stopColor="#b91c1c" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#7f1d1d" stopOpacity="1" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      {/* ============================================================ */}
      {/* 2. GUIRNALDA DE PINO & CAMPANA EN ESQUINA SUPERIOR DERECHA   */}
      {/* ============================================================ */}
      <div className="absolute top-16 right-0 pointer-events-none z-10 xmas-garland-corner scale-x-[-1]">
        <svg className="w-28 h-28" viewBox="0 0 110 110" fill="none">
          {/* Ramas de pino */}
          <path d="M-5,-5 Q35,15 65,5 Q50,30 20,45 Q5,55 -5,55 Z" fill="#14532d" opacity="0.9" />
          <path d="M-5,-5 Q20,30 45,35 Q30,55 5,65 Z" fill="#166534" opacity="0.85" />
          <path d="M-5,-5 Q40,5 75,25 Q55,45 25,50 Z" fill="#15803d" opacity="0.75" />
          {/* Esfera navideña dorada */}
          <g className="xmas-bauble-pendulum-alt" style={{ transformOrigin: "52px 26px" }}>
            <line x1="52" y1="26" x2="52" y2="48" stroke="#f59e0b" strokeWidth="1" />
            <rect x="50" y="46" width="4" height="3" rx="1" fill="#b45309" />
            <circle cx="52" cy="57" r="8" fill="#f59e0b" />
            <ellipse cx="49.5" cy="54.5" rx="2.5" ry="3.5" fill="#ffffff" opacity="0.65" transform="rotate(-30 49.5 54.5)" />
          </g>
        </svg>
      </div>

      {/* ============================================================ */}
      {/* 3. SANTA VOLANDO EN SU TRINEO CON RENOS (Cruza el cielo)     */}
      {/* ============================================================ */}
      <div
        className="xmas-floating-item xmas-desktop-only"
        style={{
          top: "14vh",
          left: "0",
          animationName: "santaFlightAcross",
          animationDuration: "26s",
          animationTimingFunction: "ease-in-out",
          animationIterationCount: "infinite",
          animationDelay: "-6s",
        }}
      >
        <div className="relative flex items-center">
          {/* Silueta de Santa Claus y Renos */}
          <svg
            width="170"
            height="50"
            viewBox="0 0 200 60"
            fill="none"
            className="drop-shadow-[0_4px_12px_rgba(245,158,11,0.35)]"
          >
            {/* Rastro mágico de estrellas doradas detrás */}
            <circle cx="10" cy="38" r="1.5" fill="#fde047" opacity="0.6" />
            <circle cx="18" cy="33" r="2" fill="#fef08a" opacity="0.8" />
            <circle cx="28" cy="36" r="1.5" fill="#facc15" opacity="0.7" />
            <circle cx="36" cy="31" r="2" fill="#ffffff" opacity="0.9" />

            {/* Trineo de Santa */}
            <path
              d="M45 42 C48 48, 70 48, 80 43 C83 41, 85 36, 84 32 C82 30, 78 30, 75 32 C70 34, 52 35, 48 32 C44 29, 41 33, 42 36 Z"
              fill="#dc2626"
            />
            {/* Patín dorado del trineo */}
            <path
              d="M40 45 C50 49, 78 49, 86 44 C89 42, 91 38, 89 36"
              stroke="#f59e0b"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line x1="50" y1="41" x2="52" y2="46" stroke="#f59e0b" strokeWidth="1.5" />
            <line x1="72" y1="41" x2="74" y2="46" stroke="#f59e0b" strokeWidth="1.5" />

            {/* Costal de regalos */}
            <ellipse cx="56" cy="28" rx="8" ry="9" fill="#b45309" />
            <circle cx="60" cy="23" r="2" fill="#f59e0b" />

            {/* Santa Claus */}
            <circle cx="68" cy="27" r="5" fill="#f87171" />
            {/* Barba blanca */}
            <path d="M66 28 C66 33, 73 33, 73 28 Z" fill="#ffffff" />
            {/* Gorro de Santa */}
            <path d="M65 24 C67 20, 73 20, 74 24 Z" fill="#dc2626" />
            <circle cx="64" cy="24" r="1.5" fill="#ffffff" />

            {/* Riendas hacia los renos */}
            <path d="M72 30 Q105 32 135 28" stroke="#fbbf24" strokeWidth="0.9" opacity="0.8" />
            <path d="M72 30 Q135 34 175 24" stroke="#fbbf24" strokeWidth="0.9" opacity="0.7" />

            {/* Reno 1 (Medio) */}
            <g transform="translate(125, 12)">
              {/* Cuerpo del reno */}
              <ellipse cx="14" cy="18" rx="7" ry="4" fill="#78350f" />
              {/* Cuello y cabeza */}
              <path d="M18 16 C20 12, 23 10, 25 11 C25 14, 21 17, 19 18 Z" fill="#78350f" />
              <circle cx="25" cy="11" r="3" fill="#78350f" />
              {/* Cornamenta */}
              <path d="M24 9 L23 4 M24 6 L26 4 M24 9 L26 7" stroke="#b45309" strokeWidth="1.2" strokeLinecap="round" />
              {/* Patas en salto */}
              <path d="M9 19 L6 26 M17 19 L21 26 M11 19 L13 25 M19 18 L24 23" stroke="#78350f" strokeWidth="1.4" strokeLinecap="round" />
            </g>

            {/* Reno 2 - Rodolfo al frente con nariz roja brillante */}
            <g transform="translate(165, 8)">
              {/* Cuerpo */}
              <ellipse cx="14" cy="18" rx="7" ry="4" fill="#78350f" />
              {/* Cuello y cabeza */}
              <path d="M18 16 C20 12, 23 10, 25 11 C25 14, 21 17, 19 18 Z" fill="#78350f" />
              <circle cx="25" cy="11" r="3" fill="#78350f" />
              {/* Nariz roja de Rodolfo con glow */}
              <circle cx="28" cy="12" r="2" fill="#ef4444" className="animate-pulse" />
              {/* Cornamenta */}
              <path d="M24 9 L23 4 M24 6 L26 4 M24 9 L26 7" stroke="#b45309" strokeWidth="1.2" strokeLinecap="round" />
              {/* Patas en vuelo */}
              <path d="M9 19 L5 25 M17 19 L22 25 M11 19 L13 25 M19 18 L24 23" stroke="#78350f" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          </svg>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 4. COPOS DE NIEVE CAYENDO SUAVEMENTE (Snowfall Effect)      */}
      {/* ============================================================ */}

      {/* Copo 1 (Copo detallado SVG) */}
      <div
        className="xmas-floating-item xmas-snowflake"
        style={{
          left: "5%",
          top: "-5vh",
          animation: "snowfallDrift 11s ease-in-out infinite",
          animationDelay: "-2s",
          ["--snow-drift" as string]: "35px",
          ["--snow-opacity" as string]: "0.85",
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <line x1="12" y1="2" x2="12" y2="22" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
          <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
          <polyline points="9 5 12 2 15 5" />
          <polyline points="9 19 12 22 15 19" />
          <polyline points="5 9 2 12 5 15" />
          <polyline points="19 9 22 12 19 15" />
        </svg>
      </div>

      {/* Copo 2 (Copito suave) */}
      <div
        className="xmas-floating-item xmas-snowflake"
        style={{
          left: "14%",
          top: "-5vh",
          animation: "snowfallDrift 15s ease-in-out infinite",
          animationDelay: "-8s",
          ["--snow-drift" as string]: "-30px",
          ["--snow-opacity" as string]: "0.7",
        }}
      >
        <span className="text-sm select-none">❄</span>
      </div>

      {/* Copo 3 (Punto de nieve flotante) */}
      <div
        className="xmas-floating-item"
        style={{
          left: "22%",
          top: "-5vh",
          animation: "snowfallDrift 13s ease-in-out infinite",
          animationDelay: "-4s",
          ["--snow-drift" as string]: "20px",
          ["--snow-opacity" as string]: "0.6",
        }}
      >
        <div className="w-2.5 h-2.5 rounded-full bg-white/80 shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
      </div>

      {/* Copo 4 (Copo cristalino grande) */}
      <div
        className="xmas-floating-item xmas-snowflake xmas-desktop-only"
        style={{
          left: "32%",
          top: "-5vh",
          animation: "snowfallDrift 14s ease-in-out infinite",
          animationDelay: "-11s",
          ["--snow-drift" as string]: "-40px",
          ["--snow-opacity" as string]: "0.9",
        }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <line x1="12" y1="2" x2="12" y2="22" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
          <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
          <circle cx="12" cy="12" r="3" fill="#ffffff" />
        </svg>
      </div>

      {/* Copo 5 (Punto de nieve) */}
      <div
        className="xmas-floating-item"
        style={{
          left: "41%",
          top: "-5vh",
          animation: "snowfallDrift 16s ease-in-out infinite",
          animationDelay: "-1s",
          ["--snow-drift" as string]: "25px",
          ["--snow-opacity" as string]: "0.5",
        }}
      >
        <div className="w-2 h-2 rounded-full bg-cyan-100/70 shadow-[0_0_6px_rgba(186,230,253,0.8)]" />
      </div>

      {/* Copo 6 (Estrellita de nieve centro) */}
      <div
        className="xmas-floating-item xmas-snowflake"
        style={{
          left: "52%",
          top: "-5vh",
          animation: "snowfallDrift 12s ease-in-out infinite",
          animationDelay: "-7s",
          ["--snow-drift" as string]: "-25px",
          ["--snow-opacity" as string]: "0.8",
        }}
      >
        <span className="text-base select-none">❅</span>
      </div>

      {/* Copo 7 (Copo cristalino mediano) */}
      <div
        className="xmas-floating-item xmas-snowflake xmas-desktop-only"
        style={{
          left: "62%",
          top: "-5vh",
          animation: "snowfallDrift 17s ease-in-out infinite",
          animationDelay: "-13s",
          ["--snow-drift" as string]: "35px",
          ["--snow-opacity" as string]: "0.75",
        }}
      >
        <span className="text-lg select-none">❄</span>
      </div>

      {/* Copo 8 (Punto brillante) */}
      <div
        className="xmas-floating-item"
        style={{
          left: "71%",
          top: "-5vh",
          animation: "snowfallDrift 14s ease-in-out infinite",
          animationDelay: "-5s",
          ["--snow-drift" as string]: "-20px",
          ["--snow-opacity" as string]: "0.65",
        }}
      >
        <div className="w-2.5 h-2.5 rounded-full bg-white/85 shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
      </div>

      {/* Copo 9 (Copo SVG derecha) */}
      <div
        className="xmas-floating-item xmas-snowflake"
        style={{
          left: "82%",
          top: "-5vh",
          animation: "snowfallDrift 13s ease-in-out infinite",
          animationDelay: "-9s",
          ["--snow-drift" as string]: "30px",
          ["--snow-opacity" as string]: "0.85",
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <line x1="12" y1="2" x2="12" y2="22" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
          <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
          <polyline points="9 5 12 2 15 5" />
          <polyline points="9 19 12 22 15 19" />
        </svg>
      </div>

      {/* Copo 10 (Extremo derecho) */}
      <div
        className="xmas-floating-item xmas-snowflake"
        style={{
          left: "92%",
          top: "-5vh",
          animation: "snowfallDrift 15s ease-in-out infinite",
          animationDelay: "-3s",
          ["--snow-drift" as string]: "-30px",
          ["--snow-opacity" as string]: "0.75",
        }}
      >
        <span className="text-sm select-none">❄</span>
      </div>

      {/* ============================================================ */}
      {/* 5. DESTELLOS MÁGICOS DISCRETOS (Twinkles festivos en cabecera) */}
      {/* ============================================================ */}
      <div
        className="absolute top-20 left-[18%] pointer-events-none text-amber-300/80 text-xs"
        style={{ animation: "starTwinkle 3.2s ease-in-out infinite" }}
      >
        ✨
      </div>
      <div
        className="absolute top-24 right-[25%] pointer-events-none text-amber-300/80 text-xs"
        style={{ animation: "starTwinkle 4s ease-in-out infinite 1.5s" }}
      >
        ✨
      </div>
      <div
        className="absolute top-28 left-[45%] pointer-events-none text-emerald-300/70 text-xs xmas-desktop-only"
        style={{ animation: "starTwinkle 3.6s ease-in-out infinite 0.8s" }}
      >
        ⭐
      </div>
    </div>
  );
}
