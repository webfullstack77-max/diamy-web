"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface CatalogItem {
  id: string;
  title: string;
  subtitle: string;
  pdfUrl: string;
  badge: string;
  order: number;
  isActive: boolean;
}

export default function QuickFastCatalogsManager({
  onChange,
  onToast,
}: {
  onChange: () => void;
  onToast: (text: string, type?: "success" | "error" | "info") => void;
}) {
  const [catalogs, setCatalogs] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);

  // Nuevo buzón
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badge, setBadge] = useState("🎄 PDF");
  const [pdfUrl, setPdfUrl] = useState("");
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [savingNew, setSavingNew] = useState(false);
  const [replacingId, setReplacingId] = useState<string | null>(null);

  const newPdfRef = useRef<HTMLInputElement>(null);
  const replacePdfRef = useRef<HTMLInputElement>(null);
  const replaceTargetId = useRef<string | null>(null);

  const loadCatalogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/quick-fast/catalogs");
      if (res.ok) {
        const data = await res.json();
        setCatalogs(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalogs();
  }, [loadCatalogs]);

  async function uploadPdfFile(file: File): Promise<string | null> {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      onToast("Selecciona un archivo .PDF válido", "error");
      return null;
    }
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const raw = await res.text();
    let data: { url?: string; error?: string } = {};
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error(`Error del servidor (${res.status}) al subir el PDF`);
    }
    if (!res.ok || !data.url) {
      throw new Error(data.error || "No se pudo subir el PDF");
    }
    return data.url;
  }

  async function handleNewPdfSelect(file: File) {
    setUploadingPdf(true);
    try {
      const url = await uploadPdfFile(file);
      if (url) {
        setPdfUrl(url);
        if (!title.trim()) {
          setTitle(file.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " "));
        }
        onToast("📄 PDF subido correctamente", "success");
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Error al subir PDF", "error");
    } finally {
      setUploadingPdf(false);
    }
  }

  async function handleCreateCatalog(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !pdfUrl) {
      onToast("Escribe un título y sube el archivo PDF", "error");
      return;
    }
    setSavingNew(true);
    try {
      const res = await fetch("/api/admin/quick-fast/catalogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          subtitle: subtitle.trim(),
          badge: badge.trim() || "🎄 PDF",
          pdfUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al crear buzón");
      setCatalogs((prev) => [...prev, data]);
      setTitle("");
      setSubtitle("");
      setBadge("🎄 PDF");
      setPdfUrl("");
      setShowNew(false);
      onChange();
      onToast("📬 Buzón agregado y visible en el inicio", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Error al guardar", "error");
    } finally {
      setSavingNew(false);
    }
  }

  async function handleReplacePdf(file: File) {
    const targetId = replaceTargetId.current;
    if (!targetId) return;
    setReplacingId(targetId);
    try {
      const url = await uploadPdfFile(file);
      if (!url) return;
      const res = await fetch(`/api/admin/quick-fast/catalogs/${targetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pdfUrl: url }),
      });
      if (!res.ok) throw new Error("Error actualizando PDF");
      const updated = await res.json();
      setCatalogs((prev) => prev.map((c) => (c.id === targetId ? updated : c)));
      onChange();
      onToast("📄 PDF actualizado en el buzón", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Error actualizando PDF", "error");
    } finally {
      setReplacingId(null);
      replaceTargetId.current = null;
    }
  }

  async function handleToggle(cat: CatalogItem) {
    const next = !cat.isActive;
    setCatalogs((prev) => prev.map((c) => (c.id === cat.id ? { ...c, isActive: next } : c)));
    const res = await fetch(`/api/admin/quick-fast/catalogs/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: next }),
    });
    if (!res.ok) {
      setCatalogs((prev) => prev.map((c) => (c.id === cat.id ? cat : c)));
      onToast("No se pudo actualizar visibilidad", "error");
      return;
    }
    onChange();
    onToast(next ? "Buzón visible en el inicio" : "Buzón oculto", "info");
  }

  async function handleDelete(cat: CatalogItem) {
    if (!window.confirm(`¿Eliminar el buzón "${cat.title}"?`)) return;
    const res = await fetch(`/api/admin/quick-fast/catalogs/${cat.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      onToast("Error al eliminar buzón", "error");
      return;
    }
    setCatalogs((prev) => prev.filter((c) => c.id !== cat.id));
    onChange();
    onToast("Buzón eliminado", "info");
  }

  return (
    <div className="bg-surface rounded-2xl border border-outline-variant p-5 sm:p-6 shadow-sm space-y-4">
      <input
        ref={replacePdfRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleReplacePdf(f);
          e.target.value = "";
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl font-bold text-on-surface flex items-center gap-2">
            <span>📬</span>
            <span>Buzones de Catálogos PDF</span>
          </h2>
          <p className="text-xs text-on-surface-muted mt-0.5">
            Aparecen debajo del carrusel navideño para que tus clientes abran el buzón y descarguen cada catálogo en PDF.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary-dark transition"
        >
          <span className="material-symbol" style={{ fontSize: "16px" }}>
            {showNew ? "close" : "add"}
          </span>
          {showNew ? "Cancelar" : "Nuevo buzón PDF"}
        </button>
      </div>

      {/* Formulario Nuevo Buzón */}
      {showNew && (
        <form
          onSubmit={handleCreateCatalog}
          className="p-4 rounded-xl bg-surface-container/60 border border-outline-variant space-y-3"
        >
          <input
            ref={newPdfRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleNewPdfSelect(f);
              e.target.value = "";
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Nombre del buzón *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: Catálogo Playeras Navidad"
                className="w-full px-3 py-2 rounded-xl border border-outline-variant bg-surface text-sm text-on-surface"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Subtítulo (opcional)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Ej: Modelos disponibles 2026"
                className="w-full px-3 py-2 rounded-xl border border-outline-variant bg-surface text-sm text-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Etiqueta
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="🎄 PDF"
                className="w-full px-3 py-2 rounded-xl border border-outline-variant bg-surface text-sm text-on-surface"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => newPdfRef.current?.click()}
                disabled={uploadingPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 text-xs font-bold hover:bg-amber-500/20 transition"
              >
                <span className="material-symbol" style={{ fontSize: "16px" }}>
                  {uploadingPdf ? "progress_activity" : "picture_as_pdf"}
                </span>
                {uploadingPdf ? "Subiendo PDF..." : pdfUrl ? "Cambiar PDF" : "Subir archivo PDF *"}
              </button>
              {pdfUrl && (
                <span className="text-xs text-green-700 font-medium truncate max-w-[220px]">
                  ✅ {pdfUrl.split("/").pop()}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={savingNew || uploadingPdf || !pdfUrl}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary-dark disabled:opacity-50 transition"
            >
              <span className="material-symbol" style={{ fontSize: "16px" }}>
                save
              </span>
              {savingNew ? "Guardando..." : "Guardar buzón"}
            </button>
          </div>
        </form>
      )}

      {/* Lista de buzones */}
      {loading ? (
        <p className="text-xs text-on-surface-muted py-4 text-center">Cargando buzones...</p>
      ) : catalogs.length === 0 ? (
        <p className="text-xs text-on-surface-muted py-4 text-center">
          No hay buzones PDF configurados.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {catalogs.map((cat) => (
            <div
              key={cat.id}
              className={`p-4 rounded-xl border flex flex-col gap-3 transition ${
                cat.isActive
                  ? "border-outline-variant bg-surface-container/30"
                  : "border-outline-variant/50 bg-surface-container/10 opacity-60"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📬</span>
                    <h3 className="font-semibold text-on-surface text-sm truncate">
                      {cat.title}
                    </h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 font-semibold">
                      {cat.badge}
                    </span>
                  </div>
                  {cat.subtitle && (
                    <p className="text-xs text-on-surface-muted mt-0.5">{cat.subtitle}</p>
                  )}
                  <a
                    href={cat.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1.5"
                  >
                    <span className="material-symbol" style={{ fontSize: "14px" }}>
                      picture_as_pdf
                    </span>
                    <span className="truncate max-w-[260px]">
                      {cat.pdfUrl.split("/").pop()}
                    </span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggle(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium shrink-0 transition ${
                    cat.isActive
                      ? "bg-green-100 text-green-700 hover:bg-green-200"
                      : "bg-surface-container text-on-surface-muted"
                  }`}
                >
                  {cat.isActive ? "Visible" : "Oculto"}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant/50">
                <button
                  type="button"
                  onClick={() => {
                    replaceTargetId.current = cat.id;
                    replacePdfRef.current?.click();
                  }}
                  disabled={replacingId === cat.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline-variant bg-surface text-xs font-semibold text-on-surface hover:bg-surface-container transition"
                >
                  <span className="material-symbol" style={{ fontSize: "15px" }}>
                    {replacingId === cat.id ? "progress_activity" : "upload_file"}
                  </span>
                  {replacingId === cat.id ? "Subiendo..." : "Reemplazar PDF"}
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  className="p-1.5 rounded-lg text-on-surface-muted hover:text-error hover:bg-error/10 transition"
                  title="Eliminar buzón"
                >
                  <span className="material-symbol" style={{ fontSize: "17px" }}>
                    delete
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
