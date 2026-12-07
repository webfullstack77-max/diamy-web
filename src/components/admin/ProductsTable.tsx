"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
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

type Subcategory = { name: string } | null;
type Product = {
  id: string;
  title: string;
  slug: string;
  price: number;
  images: string[];
  isActive: boolean;
  isFeatured: boolean;
  featuredOrder: number;
  createdAt: Date | string;
  categoryId: string;
  subcategory: Subcategory;
};
type Category = { id: string; name: string };

function isVideo(url: string) {
  return /\.(mp4|webm)(\?|$)/i.test(url);
}

function SortableFeaturedItem({
  product,
  index,
  total,
  onRemove,
  onMove,
  busy,
}: {
  product: Product;
  index: number;
  total: number;
  onRemove: (id: string) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  busy: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: product.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 30 : undefined,
  };

  const thumb = product.images.find((u) => !isVideo(u)) ?? null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-3 p-2.5 rounded-xl border bg-surface transition ${
        isDragging
          ? "border-primary shadow-xl ring-2 ring-primary/30 opacity-95"
          : "border-outline-variant hover:border-primary/40"
      }`}
    >
      {/* Handle de arrastre */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        title="Arrastrar para reordenar"
        className="cursor-grab active:cursor-grabbing text-on-surface-muted hover:text-primary p-1 rounded-lg hover:bg-surface-container shrink-0 touch-none"
      >
        <span className="material-symbol" style={{ fontSize: "18px" }}>
          drag_indicator
        </span>
      </button>

      {/* Posición */}
      <span className="w-6 h-6 rounded-full bg-amber-500/15 text-amber-600 font-bold text-xs flex items-center justify-center shrink-0">
        {index + 1}
      </span>

      {/* Miniatura */}
      <div className="w-10 h-10 rounded-lg overflow-hidden bg-surface-container border border-outline-variant/60 shrink-0 flex items-center justify-center">
        {thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumb}
            alt={product.title}
            className="w-full h-full object-cover"
            draggable={false}
          />
        ) : (
          <span className="material-symbol text-outline" style={{ fontSize: "18px" }}>
            image
          </span>
        )}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-on-surface line-clamp-1">
          {product.title}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[11px] text-on-surface-muted">
            ${product.price.toLocaleString("es-MX")}
          </span>
          {!product.isActive && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-medium">
              Inactivo
            </span>
          )}
        </div>
      </div>

      {/* Flechas para mover rápido (móvil y escritorio) */}
      <div className="flex items-center gap-0.5 shrink-0">
        <button
          type="button"
          onClick={() => onMove(index, -1)}
          disabled={index === 0 || busy}
          title="Mover arriba"
          className="p-1 rounded-lg text-on-surface-muted hover:text-primary hover:bg-surface-container disabled:opacity-30 transition"
        >
          <span className="material-symbol" style={{ fontSize: "16px" }}>
            arrow_upward
          </span>
        </button>
        <button
          type="button"
          onClick={() => onMove(index, 1)}
          disabled={index === total - 1 || busy}
          title="Mover abajo"
          className="p-1 rounded-lg text-on-surface-muted hover:text-primary hover:bg-surface-container disabled:opacity-30 transition"
        >
          <span className="material-symbol" style={{ fontSize: "16px" }}>
            arrow_downward
          </span>
        </button>
      </div>

      {/* Quitar de destacados */}
      <button
        type="button"
        onClick={() => onRemove(product.id)}
        disabled={busy}
        title="Quitar de Productos Destacados"
        className="p-1.5 rounded-lg text-amber-500 hover:text-error hover:bg-error/10 disabled:opacity-40 transition shrink-0"
      >
        <span
          className="material-symbol"
          style={{ fontSize: "18px", fontVariationSettings: "'FILL' 1" }}
        >
          star
        </span>
      </button>
    </div>
  );
}

export default function ProductsTable({
  products: initialProducts,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const [items, setItems] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [togglingIds, setTogglingIds] = useState<Record<string, boolean>>({});
  const [orderStatus, setOrderStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 5 } })
  );

  // Lista ordenada de productos destacados (mismo criterio que la homepage)
  const featuredProducts = useMemo(() => {
    return items
      .filter((p) => p.isFeatured)
      .sort((a, b) => {
        if (a.featuredOrder !== b.featuredOrder) {
          return a.featuredOrder - b.featuredOrder;
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [items]);

  const activeFeaturedCount = useMemo(
    () => featuredProducts.filter((p) => p.isActive).length,
    [featuredProducts]
  );

  async function handleToggleFeatured(product: Product) {
    const nextFeatured = !product.isFeatured;
    const prevItems = items;
    setErrorMsg(null);
    setTogglingIds((prev) => ({ ...prev, [product.id]: true }));

    // Calcular orden optimista al final de los destacados actuales
    const maxOrder = featuredProducts.reduce(
      (max, p) => (p.featuredOrder > max ? p.featuredOrder : max),
      -1
    );
    const optimisticOrder = nextFeatured ? maxOrder + 1 : product.featuredOrder;

    setItems((prev) =>
      prev.map((p) =>
        p.id === product.id
          ? { ...p, isFeatured: nextFeatured, featuredOrder: optimisticOrder }
          : p
      )
    );

    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured: nextFeatured }),
      });
      if (!res.ok) throw new Error("No se pudo actualizar");
      const updated = await res.json();
      setItems((prev) =>
        prev.map((p) =>
          p.id === product.id
            ? {
                ...p,
                isFeatured: updated.isFeatured,
                featuredOrder: updated.featuredOrder,
              }
            : p
        )
      );
    } catch {
      setItems(prevItems);
      setErrorMsg("No se pudo actualizar el estado de destacado. Intenta de nuevo.");
    } finally {
      setTogglingIds((prev) => {
        const next = { ...prev };
        delete next[product.id];
        return next;
      });
    }
  }

  async function saveFeaturedOrder(newOrderedList: Product[]) {
    const prevItems = items;
    const orderMap = new Map(newOrderedList.map((p, idx) => [p.id, idx]));

    setItems((prev) =>
      prev.map((p) =>
        orderMap.has(p.id) ? { ...p, featuredOrder: orderMap.get(p.id)! } : p
      )
    );
    setOrderStatus("saving");
    setErrorMsg(null);

    try {
      const res = await fetch("/api/admin/products/featured-order", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: newOrderedList.map((p) => p.id) }),
      });
      if (!res.ok) throw new Error("Error guardando orden");
      setOrderStatus("saved");
      setTimeout(() => {
        setOrderStatus((cur) => (cur === "saved" ? "idle" : cur));
      }, 2200);
    } catch {
      setItems(prevItems);
      setOrderStatus("error");
      setErrorMsg("No se pudo guardar el nuevo orden. Intenta de nuevo.");
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = featuredProducts.findIndex((p) => p.id === active.id);
    const newIndex = featuredProducts.findIndex((p) => p.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(featuredProducts, oldIndex, newIndex);
    saveFeaturedOrder(reordered);
  }

  function handleMoveFeatured(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= featuredProducts.length) return;
    const reordered = arrayMove(featuredProducts, index, targetIndex);
    saveFeaturedOrder(reordered);
  }

  const q = search.toLowerCase().trim();
  const filtered = items.filter((p) => {
    if (onlyFeatured && !p.isFeatured) return false;
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q)
    );
  });

  // Agrupar por categoría
  const grouped = filtered.reduce<Record<string, Product[]>>((acc, p) => {
    if (!acc[p.categoryId]) acc[p.categoryId] = [];
    acc[p.categoryId].push(p);
    return acc;
  }, {});

  // Solo mostrar categorías que tengan resultados
  const visibleCategories = categories.filter((c) => (grouped[c.id]?.length ?? 0) > 0);

  return (
    <>
      {errorMsg && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-error/10 border border-error/30 text-error text-sm flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-error/70 hover:text-error"
          >
            <span className="material-symbol" style={{ fontSize: "18px" }}>close</span>
          </button>
        </div>
      )}

      {/* Panel de Productos Destacados con Drag & Drop */}
      <div className="mb-6 bg-surface rounded-2xl border border-outline-variant overflow-hidden">
        <button
          type="button"
          onClick={() => setPanelOpen((v) => !v)}
          className="w-full flex items-center gap-2.5 px-5 py-3.5 bg-gradient-to-r from-amber-500/10 via-primary-container/50 to-surface border-b border-outline-variant text-left hover:brightness-[0.98] transition"
        >
          <span
            className="material-symbol text-amber-500"
            style={{ fontSize: "20px", fontVariationSettings: "'FILL' 1" }}
          >
            star
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-on-surface text-sm">
                Productos Destacados del Inicio
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 font-semibold">
                {activeFeaturedCount} activo{activeFeaturedCount !== 1 ? "s" : ""} en carrusel
              </span>
              {orderStatus === "saving" && (
                <span className="text-xs text-primary font-medium flex items-center gap-1">
                  <span className="material-symbol animate-spin" style={{ fontSize: "14px" }}>
                    progress_activity
                  </span>
                  Guardando orden...
                </span>
              )}
              {orderStatus === "saved" && (
                <span className="text-xs text-green-700 font-medium flex items-center gap-1">
                  <span className="material-symbol" style={{ fontSize: "14px" }}>
                    check_circle
                  </span>
                  Orden guardado
                </span>
              )}
            </div>
          </div>
          <span
            className={`material-symbol text-on-surface-muted transition-transform ${
              panelOpen ? "rotate-180" : ""
            }`}
            style={{ fontSize: "20px" }}
          >
            expand_more
          </span>
        </button>

        {panelOpen && (
          <div className="p-4 sm:p-5 bg-surface-container/30">
            <p className="text-xs text-on-surface-muted mb-3">
              Arrastra las tarjetas o usa las flechas para elegir el <strong>orden exacto</strong> en la página de inicio. Haz clic en la estrella ⭐ de cualquier producto abajo para agregarlo o quitarlo.
            </p>

            {featuredProducts.length === 0 ? (
              <div className="py-6 px-4 text-center rounded-xl border border-dashed border-outline-variant text-xs text-on-surface-muted">
                Aún no tienes productos destacados. Haz clic en la estrella ⭐ de los productos de abajo para mostrarlos en el inicio.
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={featuredProducts.map((p) => p.id)}
                  strategy={rectSortingStrategy}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {featuredProducts.map((prod, index) => (
                      <SortableFeaturedItem
                        key={prod.id}
                        product={prod}
                        index={index}
                        total={featuredProducts.length}
                        onRemove={(id) => {
                          const target = items.find((p) => p.id === id);
                          if (target) handleToggleFeatured(target);
                        }}
                        onMove={handleMoveFeatured}
                        busy={orderStatus === "saving" || Boolean(togglingIds[prod.id])}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>
        )}
      </div>

      {/* Buscador y filtro rápido */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <span
            className="material-symbol absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted"
            style={{ fontSize: "18px" }}
          >
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o slug..."
            className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface"
            >
              <span className="material-symbol" style={{ fontSize: "18px" }}>close</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOnlyFeatured((v) => !v)}
          className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-medium transition shrink-0 ${
            onlyFeatured
              ? "bg-amber-500/15 border-amber-500/50 text-amber-700"
              : "bg-surface border-outline-variant text-on-surface-muted hover:text-on-surface hover:bg-surface-container"
          }`}
        >
          <span
            className="material-symbol"
            style={{
              fontSize: "18px",
              fontVariationSettings: onlyFeatured ? "'FILL' 1" : "'FILL' 0",
            }}
          >
            star
          </span>
          Solo destacados ({featuredProducts.length})
        </button>
      </div>

      {(q || onlyFeatured) && (
        <p className="text-sm text-on-surface-muted mb-4">
          {filtered.length} resultado{filtered.length !== 1 ? "s" : ""}
          {q ? <> para &ldquo;{search}&rdquo;</> : ""}
          {onlyFeatured ? " en destacados" : ""}
        </p>
      )}

      {visibleCategories.length === 0 && (
        <p className="text-sm text-on-surface-muted py-8 text-center">
          No se encontraron productos.
        </p>
      )}

      <div className="space-y-6">
        {visibleCategories.map((cat) => {
          const catItems = grouped[cat.id] ?? [];
          return (
            <div
              key={cat.id}
              className="bg-surface rounded-2xl border border-outline-variant overflow-hidden"
            >
              <div className="flex items-center gap-2 px-5 py-3 bg-primary-container border-b border-outline-variant">
                <span className="material-symbol text-primary" style={{ fontSize: "18px" }}>
                  category
                </span>
                <span className="font-semibold text-primary text-sm">{cat.name}</span>
                <span className="ml-auto text-xs text-on-surface-muted">
                  {catItems.length} producto{catItems.length !== 1 ? "s" : ""}
                </span>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-surface-container border-b border-outline-variant/50">
                  <tr>
                    <th className="text-center px-3 py-2.5 text-on-surface-muted font-medium w-14">
                      Dest.
                    </th>
                    <th className="text-left px-4 py-2.5 text-on-surface-muted font-medium">
                      Producto
                    </th>
                    <th className="text-left px-4 py-2.5 text-on-surface-muted font-medium hidden sm:table-cell">
                      Subcategoría
                    </th>
                    <th className="text-left px-4 py-2.5 text-on-surface-muted font-medium">
                      Precio
                    </th>
                    <th className="text-left px-4 py-2.5 text-on-surface-muted font-medium hidden sm:table-cell">
                      Estado
                    </th>
                    <th className="text-right px-5 py-2.5 text-on-surface-muted font-medium">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {catItems.map((p, i) => {
                    const thumb = p.images.find((u) => !isVideo(u)) ?? null;
                    const isBusy = Boolean(togglingIds[p.id]);
                    return (
                      <tr
                        key={p.id}
                        className={`border-b border-outline-variant/50 last:border-0 ${
                          i % 2 === 0 ? "" : "bg-surface-container/20"
                        }`}
                      >
                        {/* Estrella rápida de Destacado */}
                        <td className="px-3 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(p)}
                            disabled={isBusy}
                            title={
                              p.isFeatured
                                ? "Quitar de Productos Destacados"
                                : "Agregar a Productos Destacados"
                            }
                            className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition disabled:opacity-40 ${
                              p.isFeatured
                                ? "text-amber-500 bg-amber-500/10 hover:bg-amber-500/20"
                                : "text-on-surface-muted/40 hover:text-amber-500 hover:bg-amber-500/10"
                            }`}
                          >
                            <span
                              className="material-symbol"
                              style={{
                                fontSize: "20px",
                                fontVariationSettings: p.isFeatured ? "'FILL' 1" : "'FILL' 0",
                              }}
                            >
                              star
                            </span>
                          </button>
                        </td>

                        {/* Miniatura + Título */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg overflow-hidden bg-surface-container border border-outline-variant/60 shrink-0 hidden xs:flex sm:flex items-center justify-center">
                              {thumb ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={thumb}
                                  alt={p.title}
                                  className="w-full h-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <span
                                  className="material-symbol text-outline"
                                  style={{ fontSize: "16px" }}
                                >
                                  image
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <span className="font-medium text-on-surface line-clamp-1">
                                {p.title}
                              </span>
                              <span className="text-xs text-on-surface-muted block truncate">
                                {p.slug}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3 hidden sm:table-cell">
                          {p.subcategory ? (
                            <span className="text-xs bg-primary-container text-primary px-2 py-0.5 rounded-full">
                              {p.subcategory.name}
                            </span>
                          ) : (
                            <span className="text-xs text-on-surface-muted">—</span>
                          )}
                        </td>

                        <td className="px-4 py-3 font-medium whitespace-nowrap">
                          ${p.price.toLocaleString("es-MX")}
                        </td>

                        <td className="px-4 py-3 hidden sm:table-cell">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                              p.isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-surface-container text-on-surface-muted"
                            }`}
                          >
                            {p.isActive ? "Activo" : "Inactivo"}
                          </span>
                        </td>

                        <td className="px-5 py-3 text-right">
                          <Link
                            href={`/admin/productos/${p.id}`}
                            className="inline-flex items-center gap-1 text-primary text-xs font-medium hover:underline"
                          >
                            <span className="material-symbol" style={{ fontSize: "14px" }}>
                              edit
                            </span>
                            Editar
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    </>
  );
}
