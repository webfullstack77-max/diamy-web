import { prisma } from "@/lib/prisma";
import type { PopupConfig, PopupSlide, PopupTheme } from "@/types/popup";

export const DEFAULT_POPUP_CONFIG: PopupConfig = {
  isActive: true,
  theme: "navidad",
  title: "Temporada Navideña",
  subtitle: "Playeras Navideñas, Regalos & Diseños Exclusivos",
  buttonText: "Ver Producto",
  displayFrequency: "always",
  autoPlayInterval: 4,
  slides: [
    {
      id: "slide-1",
      title: "Playera Santa Claus Retro — Merry Christmas",
      subtitle: "Estampado DTF alta definición sobre 100% algodón suave",
      badge: "🎄 Especial Navidad",
      imageUrl: "/uploads/navidad-playera-santa-mockup.jpg",
      linkUrl: "/catalogo",
    },
    {
      id: "slide-2",
      title: "Playeras Navideñas Familiares & Parejas",
      subtitle: "Colores festivos y diseños personalizados para tus posadas",
      badge: "🎁 Más Pedidas",
      imageUrl: "/uploads/ARTE-PNG-8-telegram-plantillasPrEmiumFree.png",
      linkUrl: "/personalizador",
    },
    {
      id: "slide-3",
      title: "Diseños Personalizados para Navidad & Año Nuevo",
      subtitle: "Mándanos tu diseño o frase navideña favorita y lo estampamos",
      badge: "✨ Edición Festiva",
      imageUrl: "/uploads/ARTE-PNG-10-telegram-plantillasPrEmiumFree.png",
      linkUrl: "/personalizador",
    },
  ],
  updatedAt: new Date().toISOString(),
};

export async function getPopupConfig(): Promise<PopupConfig> {
  try {
    const row = await prisma.popupConfig.findUnique({
      where: { id: "main" },
    });

    if (!row) {
      return await savePopupConfig(DEFAULT_POPUP_CONFIG);
    }

    let slides: PopupSlide[] = [];
    try {
      slides = JSON.parse(row.slides);
    } catch {
      slides = DEFAULT_POPUP_CONFIG.slides;
    }

    // Transición estacional automática: si venía de Halloween, migrar a Navidad
    const rawTheme = (row.theme as PopupTheme) || "navidad";
    const effectiveTheme: PopupTheme = rawTheme === "halloween" ? "navidad" : rawTheme;
    const effectiveTitle = row.title === "Temporada de Halloween" ? DEFAULT_POPUP_CONFIG.title : row.title;
    const effectiveSubtitle = row.subtitle === "Playeras exclusivas Halloween"
      ? DEFAULT_POPUP_CONFIG.subtitle
      : (row.subtitle || undefined);

    let effectiveSlides = slides;
    if (
      slides.length === 0 ||
      slides.some((s) => s.title.includes("Demon Hunters") || s.title.includes("Halloween") || s.badge?.includes("Spooky"))
    ) {
      effectiveSlides = DEFAULT_POPUP_CONFIG.slides;
    }

    return {
      isActive: row.isActive,
      theme: effectiveTheme,
      title: effectiveTitle,
      subtitle: effectiveSubtitle,
      buttonText: row.buttonText || "Ver Producto",
      slides: effectiveSlides,
      autoPlayInterval: row.autoPlayInterval,
      displayFrequency: (row.displayFrequency as PopupConfig["displayFrequency"]) || "always",
      updatedAt: row.updatedAt.toISOString(),
    };
  } catch (error) {
    console.error("Error reading popup config from database:", error);
    return DEFAULT_POPUP_CONFIG;
  }
}

export async function savePopupConfig(config: PopupConfig): Promise<PopupConfig> {
  try {
    const slidesJson = JSON.stringify(config.slides || []);
    const row = await prisma.popupConfig.upsert({
      where: { id: "main" },
      create: {
        id: "main",
        isActive: config.isActive ?? true,
        theme: config.theme || "navidad",
        title: config.title || DEFAULT_POPUP_CONFIG.title,
        subtitle: config.subtitle || null,
        buttonText: config.buttonText || "Ver Producto",
        slides: slidesJson,
        autoPlayInterval: config.autoPlayInterval ?? 4,
        displayFrequency: config.displayFrequency || "always",
      },
      update: {
        isActive: config.isActive ?? true,
        theme: config.theme || "navidad",
        title: config.title || DEFAULT_POPUP_CONFIG.title,
        subtitle: config.subtitle || null,
        buttonText: config.buttonText || "Ver Producto",
        slides: slidesJson,
        autoPlayInterval: config.autoPlayInterval ?? 4,
        displayFrequency: config.displayFrequency || "always",
      },
    });

    let slides: PopupSlide[] = [];
    try {
      slides = JSON.parse(row.slides);
    } catch {
      slides = config.slides || [];
    }

    return {
      isActive: row.isActive,
      theme: (row.theme as PopupTheme) || "navidad",
      title: row.title,
      subtitle: row.subtitle || undefined,
      buttonText: row.buttonText || undefined,
      slides,
      autoPlayInterval: row.autoPlayInterval,
      displayFrequency: (row.displayFrequency as PopupConfig["displayFrequency"]) || "always",
      updatedAt: row.updatedAt.toISOString(),
    };
  } catch (error) {
    console.error("Error saving popup config to database:", error);
    throw error;
  }
}
