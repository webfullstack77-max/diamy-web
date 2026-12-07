-- CreateTable
CREATE TABLE "quick_fast_catalogs" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL DEFAULT '',
    "pdfUrl" TEXT NOT NULL,
    "badge" TEXT NOT NULL DEFAULT '🎄 PDF',
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quick_fast_catalogs_pkey" PRIMARY KEY ("id")
);

-- Pre-cargar los 2 buzones navideños iniciales
INSERT INTO "quick_fast_catalogs" ("id", "title", "subtitle", "pdfUrl", "badge", "order", "isActive", "updatedAt")
VALUES
  ('qfc_coronas_2026', 'Catálogo Coronas', 'Coronas y adornos navideños 2026', '/catalogos/Catalogo_Coronas_Adornos_Navidad_2026_Diamy.pdf', '🎄 15 págs · PDF', 0, true, CURRENT_TIMESTAMP),
  ('qfc_esferas_2026', 'Catálogo Esferas', 'Esferas navideñas personalizadas 2026', '/catalogos/Catalogo_Esferas_Navidenas_2026_Diamy.pdf', '✨ 10 págs · PDF', 1, true, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;
