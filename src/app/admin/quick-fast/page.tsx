"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import QuickFastCatalogsManager from "@/components/admin/QuickFastCatalogsManager";

interface QuickFastItem {
  id: string;
  imageUrl: string;
  description: string;
  order: number;
  isActive: boolean;
  createdAt: string;
}

function SortableQuickFastCard({
  item,
  index,
  total,
  onSaveDescription,
  onToggleActive,
  onDelete,
  onMove,
  busy,
}: {
  item: QuickFastItem;
  index: number;
  total: number;
  onSaveDescription: (id: string, description: string) => Promise<void>;
  onToggleActive: (item: QuickFastItem) => Promise<void>;
  onDelete: (item: QuickFastItem) => Promise<void>;
  onMove: (index: number, dir: -1 | 1) => void;
  busy: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const [editing, setEditing] = useState(false);
  const [draftDesc, setDraftDesc] = useState(item.description);
  const [savingDesc, setSavingDesc] = useState(false);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 30 : undefined,
  };

  async function handleSaveEdit() {
    setSavingDesc(true);
    try {
      await onSaveDescription(item.id, draftDesc);
      setEditing(false);
    } finally {
      setSavingDesc(false);
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-2xl border bg-surface overflow-hidden flex flex-col transition ${
        isDragging
          ? "border-primary shadow-2xl ring-2 ring-primary/30 opacity-95"
          : item.isActive
          ? "border-outline-variant hover:border-primary/40"
          : "border-outline-variant/60 opacity-65"
      }`}
    >
      {/* Top bar con drag handle y posición */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-surface-container/60 border-b border-outline-variant/50">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            {...attributes}
            {...listeners}
            title="Arrastrar para cambiar orden"
            className="cursor-grab active:cursor-grabbing p-1 rounded-lg text-on-surface-muted hover:text-primary hover:bg-surface touch-none"
          >
            <span className="material-symbol" style={{ fontSize: "18px" }}>
              drag_indicator
            </span>
          </button>
          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 text-xs font-bold">
            #{index + 1}
          </span>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onMove(index, -1)}
            disabled={index === 0 || busy}
            title="Mover antes"
            className="p-1 rounded-lg text-on-surface-muted hover:text-primary hover:bg-surface disabled:opacity-30 transition"
          >
            <span className="material-symbol" style={{ fontSize: "16px" }}>
              chevron_left
            </span>
          </button>
          <button
            type="button"
            onClick={() => onMove(index, 1)}
            disabled={index === total - 1 || busy}
            title="Mover después"
            className="p-1 rounded-lg text-on-surface-muted hover:text-primary hover:bg-surface disabled:opacity-30 transition"
          >
            <span className="material-symbol" style={{ fontSize: "16px" }}>
              chevron_right
            </span>
          </button>
        </div>
      </div>

      {/* Imagen */}
      <div className="relative aspect-[4/4] bg-surface-container overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.imageUrl}
          alt={item.description || "Imagen Quick & Fast"}
          className="w-full h-full object-cover"
          draggable={false}
          loading="lazy"
        />
        {!item.isActive && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/75 text-white text-[11px] font-semibold">
            Oculto
          </span>
        )}
      </div>

      {/* Descripción + acciones */}
      <div className="p-3 flex flex-col flex-1 gap-2.5">
        {editing ? (
          <div className="space-y-2">
            <textarea
              value={draftDesc}
              onChange={(e) => setDraftDesc(e.target.value)}
              rows={3}
              placeholder="Escribe la descripción del producto..."
              className="w-full px-2.5 py-1.5 rounded-lg border border-primary bg-surface text-on-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary/25 resize-none"
            />
            <div className="flex gap-1.5 justify-end">
              <button
                type="button"
                onClick={() => {
                  setDraftDesc(item.description);
                  setEditing(false);
                }}
                className="px-2.5 py-1 rounded-lg text-xs text-on-surface-muted hover:bg-surface-container transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={savingDesc}
                className="px-3 py-1 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-dark disabled:opacity-50 transition"
              >
                {savingDesc ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-on-surface leading-relaxed line-clamp-3 min-h-[3rem] whitespace-pre-line">
            {item.description || (
              <span className="italic text-on-surface-muted">Sin descripción</span>
            )}
          </p>
        )}

        <div className="mt-auto pt-2 border-t border-outline-variant/50 flex items-center justify-between gap-1">
          <button
            type="button"
            onClick={() => onToggleActive(item)}
            disabled={busy}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition ${
              item.isActive
                ? "bg-green-100 text-green-700 hover:bg-green-200"
                : "bg-surface-container text-on-surface-muted hover:text-on-surface"
            }`}
          >
            <span className="material-symbol" style={{ fontSize: "15px" }}>
              {item.isActive ? "visibility" : "visibility_off"}
            </span>
            {item.isActive ? "Visible" : "Oculto"}
          </button>

          <div className="flex items-center gap-1">
            {!editing && (
              <button
                type="button"
                onClick={() => {
                  setDraftDesc(item.description);
                  setEditing(true);
                }}
                title="Editar descripción"
                className="p-1.5 rounded-lg text-on-surface-muted hover:text-primary hover:bg-primary-container/50 transition"
              >
                <span className="material-symbol" style={{ fontSize: "16px" }}>
                  edit
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onDelete(item)}
              disabled={busy}
              title="Eliminar"
              className="p-1.5 rounded-lg text-on-surface-muted hover:text-error hover:bg-error/10 transition"
            >
              <span className="material-symbol" style={{ fontSize: "16px" }}>
                delete
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

interface OptStatus {
  phase: "optimizing" | "uploading" | "done" | "error";
  originalSize: number;
  optimizedSize?: number;
}

export default function QuickFastAdminPage() {
  const [items, setItems] = useState<QuickFastItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Formulario nuevo
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [optStatus, setOptStatus] = useState<OptStatus | null>(null);
  const [saving, setSaving] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  // Feedback
  const [toast, setToast] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);
  const [orderStatus, setOrderStatus] = useState<"idle" | "saving" | "saved">("idle");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const descInputRef = useRef<HTMLTextAreaElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 5 } })
  );

  const showToast = useCallback((text: string, type: "success" | "error" | "info" = "success") => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((cur) => (cur?.text === text ? null : cur));
    }, 3500);
  }, []);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/quick-fast");
      if (res.ok) {
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  // Optimizar cualquier imagen en el navegador directamente a WebP ligero (máx 1200px, alta nitidez)
  const optimizeImageToWebp = useCallback(async (file: File): Promise<File> => {
    if (file.type === "image/gif") return file;

    return new Promise((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const MAX_DIM = 1200;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width >= height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(file);
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) return resolve(file);
            const base =
              file.name && file.name !== "image.png"
                ? file.name.replace(/\.[^.]+$/, "")
                : `quick-fast-${Date.now()}`;
            resolve(new File([blob], `${base}.webp`, { type: "image/webp" }));
          },
          "image/webp",
          0.84
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };
      img.src = objectUrl;
    });
  }, []);

  const uploadImageFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        showToast("Selecciona o pega una imagen válida (JPG, PNG, WebP)", "error");
        return;
      }

      const originalSize = file.size;
      setUploading(true);
      setOptStatus({ phase: "optimizing", originalSize });

      try {
        const processed = await optimizeImageToWebp(file);
        setOptStatus({
          phase: "uploading",
          originalSize,
          optimizedSize: processed.size,
        });

        const safeName =
          processed.name && processed.name !== "image.png"
            ? processed.name
            : `quick-fast-${Date.now()}.webp`;

        const renamedFile = new File([processed], safeName, { type: processed.type });
        const fd = new FormData();
        fd.append("file", renamedFile);

        const res = await fetch("/api/admin/upload?format=webp", {
          method: "POST",
          body: fd,
        });

        const rawText = await res.text();
        let data: { url?: string; size?: number; format?: string; error?: string } = {};
        try {
          data = JSON.parse(rawText);
        } catch {
          if (res.status === 413) {
            throw new Error("La imagen es demasiado pesada para el servidor. Intenta de nuevo.");
          }
          throw new Error(`El servidor respondió con error (${res.status}). Intenta de nuevo.`);
        }

        if (!res.ok || !data.url) {
          throw new Error(data.error || "Error al subir imagen");
        }

        const finalSize = typeof data.size === "number" ? data.size : processed.size;
        setImageUrl(data.url);
        setOptStatus({
          phase: "done",
          originalSize,
          optimizedSize: finalSize,
        });
        showToast(
          `✅ Optimizada a WebP (${formatBytes(originalSize)} → ${formatBytes(finalSize)})`,
          "success"
        );
        setTimeout(() => descInputRef.current?.focus(), 60);
      } catch (err) {
        console.error(err);
        setOptStatus({ phase: "error", originalSize });
        showToast(
          err instanceof Error ? err.message : "Error al subir la imagen",
          "error"
        );
      } finally {
        setUploading(false);
      }
    },
    [showToast, optimizeImageToWebp]
  );

  // Pegar imagen directamente desde el portapapeles con Ctrl+V en cualquier parte de la página
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const clipboardItems = e.clipboardData?.items;
      if (!clipboardItems) return;

      for (const clipItem of Array.from(clipboardItems)) {
        if (clipItem.type.startsWith("image/")) {
          const blob = clipItem.getAsFile();
          if (blob) {
            e.preventDefault();
            uploadImageFile(blob);
            break;
          }
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [uploadImageFile]);

  // Botón explícito para leer imagen del portapapeles
  async function handlePasteButton() {
    try {
      if (!navigator.clipboard || !navigator.clipboard.read) {
        showToast("Presiona Ctrl + V en tu teclado para pegar la imagen", "info");
        return;
      }
      const clipItems = await navigator.clipboard.read();
      for (const clipItem of clipItems) {
        const imgType = clipItem.types.find((t) => t.startsWith("image/"));
        if (imgType) {
          const blob = await clipItem.getType(imgType);
          const file = new File([blob], `quick-fast-${Date.now()}.png`, { type: imgType });
          await uploadImageFile(file);
          return;
        }
      }
      showToast("No se encontró ninguna imagen copiada en el portapapeles", "error");
    } catch {
      showToast("Presiona Ctrl + V en tu teclado para pegar la imagen directamente", "info");
    }
  }

  const notifyLiveLanding = useCallback(() => {
    try {
      if (typeof BroadcastChannel !== "undefined") {
        const ch = new BroadcastChannel("diamy-quick-fast");
        ch.postMessage({ type: "updated", ts: Date.now() });
        ch.close();
      }
    } catch {
      // ignorar si BroadcastChannel no está disponible
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!imageUrl) {
      showToast("Primero sube o pega una imagen (Ctrl + V)", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/quick-fast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl,
          description: description.trim(),
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al guardar");

      setItems((prev) => [data, ...prev]);
      setImageUrl("");
      setDescription("");
      setOptStatus(null);
      notifyLiveLanding();
      showToast("🎄 ¡Guardado! Ya se muestra automáticamente en el carrusel del inicio", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Error al guardar", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveDescription(id: string, nextDesc: string) {
    const res = await fetch(`/api/admin/quick-fast/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description: nextDesc }),
    });
    if (!res.ok) {
      showToast("Error al actualizar la descripción", "error");
      return;
    }
    const updated = await res.json();
    setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
    notifyLiveLanding();
    showToast("Descripción actualizada", "success");
  }

  async function handleToggleActive(item: QuickFastItem) {
    const nextActive = !item.isActive;
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, isActive: nextActive } : it))
    );

    const res = await fetch(`/api/admin/quick-fast/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: nextActive }),
    });
    if (!res.ok) {
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, isActive: item.isActive } : it))
      );
      showToast("No se pudo cambiar la visibilidad", "error");
      return;
    }
    notifyLiveLanding();
    showToast(nextActive ? "Visible en el carrusel" : "Oculto del carrusel", "info");
  }

  async function handleDelete(item: QuickFastItem) {
    if (!window.confirm("¿Eliminar esta imagen del carrusel Quick & Fast?")) return;
    const res = await fetch(`/api/admin/quick-fast/${item.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      showToast("Error al eliminar", "error");
      return;
    }
    setItems((prev) => prev.filter((it) => it.id !== item.id));
    notifyLiveLanding();
    showToast("Imagen eliminada del carrusel", "info");
  }

  async function persistOrder(reordered: QuickFastItem[]) {
    const prevItems = items;
    setItems(reordered);
    setOrderStatus("saving");
    try {
      const res = await fetch("/api/admin/quick-fast/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: reordered.map((it) => it.id) }),
      });
      if (!res.ok) throw new Error("Error reordenando");
      notifyLiveLanding();
      setOrderStatus("saved");
      setTimeout(() => setOrderStatus((s) => (s === "saved" ? "idle" : s)), 2200);
    } catch {
      setItems(prevItems);
      setOrderStatus("idle");
      showToast("No se pudo guardar el orden", "error");
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    persistOrder(arrayMove(items, oldIndex, newIndex));
  }

  function handleMove(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    persistOrder(arrayMove(items, index, target));
  }

  const activeCount = items.filter((i) => i.isActive).length;

  return (
    <div className="max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎄</span>
            <h1 className="font-serif text-3xl font-bold text-on-surface">Quick &amp; Fast</h1>
          </div>
          <p className="text-sm text-on-surface-muted mt-1">
            Sube o pega imágenes navideñas con <kbd className="px-1.5 py-0.5 rounded bg-surface border border-outline-variant text-xs font-mono">Ctrl + V</kbd> y aparecerán automáticamente en el carrusel navideño del inicio.
          </p>
        </div>

        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-outline-variant bg-surface text-on-surface text-sm font-medium hover:bg-surface-container transition self-start sm:self-auto"
        >
          <span className="material-symbol" style={{ fontSize: "18px" }}>
            open_in_new
          </span>
          Ver carrusel en inicio
        </Link>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between gap-2 ${
            toast.type === "success"
              ? "bg-green-50 border-green-300 text-green-800"
              : toast.type === "error"
              ? "bg-error/10 border-error/30 text-error"
              : "bg-primary-container border-primary/30 text-primary"
          }`}
        >
          <span>{toast.text}</span>
          <button type="button" onClick={() => setToast(null)}>
            <span className="material-symbol" style={{ fontSize: "18px" }}>
              close
            </span>
          </button>
        </div>
      )}

      {/* FORMULARIO RÁPIDO DE CARGA */}
      <form
        onSubmit={handleSubmit}
        className="bg-surface rounded-2xl border border-outline-variant p-5 sm:p-6 shadow-sm"
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="font-semibold text-on-surface flex items-center gap-2">
            <span className="material-symbol text-amber-500" style={{ fontSize: "20px" }}>
              bolt
            </span>
            Agregar nueva imagen Quick &amp; Fast
          </h2>
          <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 font-semibold">
            💡 Presiona Ctrl + V en cualquier momento
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Zona de Imagen (Subir / Arrastrar / Pegar Ctrl+V) */}
          <div className="md:col-span-5 space-y-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) uploadImageFile(file);
                e.target.value = "";
              }}
            />

            <div
              onClick={() => !uploading && fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) uploadImageFile(file);
              }}
              className={`relative aspect-[4/3] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-4 text-center cursor-pointer transition overflow-hidden ${
                dragOver
                  ? "border-primary bg-primary-container/40"
                  : imageUrl
                  ? "border-primary/40 bg-surface-container"
                  : "border-outline-variant hover:border-primary/60 bg-surface-container/40"
              }`}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-2 text-primary px-3">
                  <span className="material-symbol animate-spin" style={{ fontSize: "34px" }}>
                    progress_activity
                  </span>
                  {optStatus && (
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-on-surface">
                        Imagen tamaño: <span className="text-primary">{formatBytes(optStatus.originalSize)}</span>
                      </p>
                      <p className="text-xs font-semibold text-amber-700 flex items-center justify-center gap-1">
                        <span>⚙️</span>
                        <span>
                          {optStatus.phase === "optimizing"
                            ? "Optimizando imagen a WebP..."
                            : "Guardando WebP optimizada..."}
                        </span>
                      </p>
                    </div>
                  )}
                </div>
              ) : imageUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt="Vista previa"
                    className="w-full h-full object-contain rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setImageUrl("");
                      setOptStatus(null);
                    }}
                    title="Quitar imagen"
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/75 hover:bg-red-600 text-white flex items-center justify-center shadow transition"
                  >
                    <span className="material-symbol" style={{ fontSize: "18px" }}>
                      close
                    </span>
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-2 text-on-surface-muted">
                  <div className="w-12 h-12 rounded-full bg-primary-container text-primary flex items-center justify-center">
                    <span className="material-symbol" style={{ fontSize: "26px" }}>
                      add_photo_alternate
                    </span>
                  </div>
                  <p className="text-sm font-medium text-on-surface">
                    Arrastra una imagen o haz clic para subir
                  </p>
                  <p className="text-xs text-on-surface-muted">
                    También puedes pegar directo con <strong>Ctrl + V</strong> · Se optimiza a WebP automáticamente
                  </p>
                </div>
              )}
            </div>

            {/* Indicador en tiempo real de tamaño y optimización WebP */}
            {optStatus && (
              <div
                className={`px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 flex-wrap ${
                  optStatus.phase === "done"
                    ? "bg-green-50 border-green-300 text-green-800"
                    : optStatus.phase === "error"
                    ? "bg-error/10 border-error/30 text-error"
                    : "bg-amber-50 border-amber-300 text-amber-900"
                }`}
              >
                <span className="font-semibold">
                  Imagen tamaño: {formatBytes(optStatus.originalSize)}
                </span>
                {optStatus.phase === "optimizing" && (
                  <span className="inline-flex items-center gap-1 font-medium">
                    <span className="material-symbol animate-spin" style={{ fontSize: "14px" }}>
                      progress_activity
                    </span>
                    Optimizando a WebP...
                  </span>
                )}
                {optStatus.phase === "uploading" && (
                  <span className="inline-flex items-center gap-1 font-medium">
                    <span className="material-symbol animate-spin" style={{ fontSize: "14px" }}>
                      progress_activity
                    </span>
                    Subiendo WebP ({optStatus.optimizedSize ? formatBytes(optStatus.optimizedSize) : ""})...
                  </span>
                )}
                {optStatus.phase === "done" && optStatus.optimizedSize !== undefined && (
                  <span className="inline-flex items-center gap-1 font-bold text-green-700">
                    <span className="material-symbol" style={{ fontSize: "15px" }}>
                      check_circle
                    </span>
                    WebP: {formatBytes(optStatus.optimizedSize)}
                    {optStatus.originalSize > optStatus.optimizedSize && (
                      <span className="px-1.5 py-0.5 rounded bg-green-200/80 text-green-900 text-[10px]">
                        -{Math.round((1 - optStatus.optimizedSize / optStatus.originalSize) * 100)}%
                      </span>
                    )}
                  </span>
                )}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-outline-variant bg-surface text-on-surface text-xs font-semibold hover:bg-surface-container transition"
              >
                <span className="material-symbol" style={{ fontSize: "16px" }}>
                  upload
                </span>
                Subir archivo
              </button>
              <button
                type="button"
                onClick={handlePasteButton}
                disabled={uploading}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 text-xs font-semibold hover:bg-amber-500/20 transition"
              >
                <span className="material-symbol" style={{ fontSize: "16px" }}>
                  content_paste
                </span>
                Pegar portapapeles
              </button>
            </div>
          </div>

          {/* Descripción + Botón Guardar */}
          <div className="md:col-span-7 flex flex-col gap-4">
            <div>
              <label
                htmlFor="qf-desc"
                className="block text-sm font-semibold text-on-surface mb-1.5"
              >
                Descripción del producto
              </label>
              <textarea
                ref={descInputRef}
                id="qf-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Ej: Esfera navideña personalizada en MDF 3mm con nombre · $45 MXN · Entrega rápida en Cuernavaca"
                className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
              />
              <p className="text-xs text-on-surface-muted mt-1.5">
                Esta descripción aparece debajo de la foto en el carrusel, en la vista en grande y se envía automáticamente cuando el cliente da clic en <strong>Pedir por WhatsApp</strong>.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3">
              {(imageUrl || description) && (
                <button
                  type="button"
                  onClick={() => {
                    setImageUrl("");
                    setDescription("");
                    setOptStatus(null);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-outline-variant text-on-surface-muted text-sm font-medium hover:bg-surface-container transition"
                >
                  Limpiar
                </button>
              )}
              <button
                type="submit"
                disabled={saving || uploading || !imageUrl}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-on-primary text-sm font-bold shadow-md disabled:opacity-50 transition cursor-pointer"
              >
                <span className="material-symbol" style={{ fontSize: "18px" }}>
                  {saving ? "progress_activity" : "save"}
                </span>
                {saving ? "Guardando..." : "Guardar y publicar"}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* LISTA DE IMÁGENES PUBLICADAS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <h2 className="font-serif text-xl font-bold text-on-surface">
              Imágenes en el carrusel
            </h2>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-green-100 text-green-700 font-semibold">
              {activeCount} visible{activeCount !== 1 ? "s" : ""} / {items.length} total
            </span>
          </div>

          {orderStatus === "saving" && (
            <span className="text-xs text-primary font-medium flex items-center gap-1">
              <span className="material-symbol animate-spin" style={{ fontSize: "15px" }}>
                progress_activity
              </span>
              Guardando orden...
            </span>
          )}
          {orderStatus === "saved" && (
            <span className="text-xs text-green-700 font-medium flex items-center gap-1">
              <span className="material-symbol" style={{ fontSize: "15px" }}>
                check_circle
              </span>
              Orden guardado
            </span>
          )}
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-on-surface-muted flex flex-col items-center gap-2">
            <span className="material-symbol animate-spin" style={{ fontSize: "28px" }}>
              progress_activity
            </span>
            Cargando imágenes...
          </div>
        ) : items.length === 0 ? (
          <div className="bg-surface rounded-2xl border border-dashed border-outline-variant p-10 text-center">
            <p className="text-base font-semibold text-on-surface">
              Aún no has subido imágenes a Quick &amp; Fast
            </p>
            <p className="text-xs text-on-surface-muted mt-1">
              Sube o pega tu primera imagen arriba con <strong>Ctrl + V</strong> y el carrusel navideño aparecerá automáticamente en tu página de inicio.
            </p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={items.map((i) => i.id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {items.map((item, idx) => (
                  <SortableQuickFastCard
                    key={item.id}
                    item={item}
                    index={idx}
                    total={items.length}
                    onSaveDescription={handleSaveDescription}
                    onToggleActive={handleToggleActive}
                    onDelete={handleDelete}
                    onMove={handleMove}
                    busy={orderStatus === "saving"}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* BUZONES DE CATÁLOGOS PDF */}
      <QuickFastCatalogsManager onChange={notifyLiveLanding} onToast={showToast} />
    </div>
  );
}
