import { jsxs as u, jsx as r, Fragment as ct } from "react/jsx-runtime";
import ar, { useMemo as V, useState as E, useRef as Y, useCallback as B, useEffect as O } from "react";
import { Filter as lr, Search as Xe, ChevronRight as Lt, X as Fe, GripVertical as zt, ArrowDownAZ as cr, ArrowUpZA as dr, RotateCcw as ur, EyeOff as Et, LayoutList as mr, ListOrdered as fr, FilterX as pr, RotateCw as gr, Settings2 as hr, Eye as yr, Settings as br, Check as xr, MoreVertical as vr, Edit2 as wr, Trash2 as Nr, Plus as Sr, Download as Cr, ArrowUp as kr, ArrowDown as Ar, ArrowUpDown as Tr, ChevronDown as Lr } from "lucide-react";
import { useSensors as Dt, useSensor as dt, PointerSensor as Ft, DndContext as $t, closestCenter as zr, useDroppable as Er, KeyboardSensor as Dr, rectIntersection as Fr } from "@dnd-kit/core";
import { useSortable as Mt, arrayMove as ut, SortableContext as Pt, verticalListSortingStrategy as $r, sortableKeyboardCoordinates as Mr, horizontalListSortingStrategy as Pr } from "@dnd-kit/sortable";
import { createPortal as $e } from "react-dom";
import { CSS as _t } from "@dnd-kit/utilities";
const de = {
  newButton: "Yeni Kayıt (Insert)",
  searchPlaceholder: "Tabloda ara...",
  groupingZoneText: "Gruplamak için sütun başlığını buraya sürükleyin",
  actionsHeader: "İşlemler",
  editAction: "Düzenle",
  deleteAction: "Sil",
  loading: "Yükleniyor...",
  noData: "Filtreye uygun kayıt bulunamadı.",
  noRecords: "Kayıt yok",
  showingAll: "Tüm kayıtlar gösteriliyor (Toplam {total} kayıt)",
  showingRange: "{total} kayıttan {start} - {end} arasındaki kayıtlar gösteriliyor",
  previousPage: "Önceki",
  nextPage: "Sonraki",
  booleanTrue: "Evet",
  booleanFalse: "Hayır",
  emptyValue: "(Boş)",
  filterTooltip: "Filtrele",
  filterTitleSuffix: "Filtresi",
  filterSearchPlaceholder: "Ara...",
  selectAll: "(Hepsini Seç)",
  noFilterResults: "Sonuç bulunamadı",
  advancedFilterButton: "Gelişmiş Filtreleme",
  clear: "Temizle",
  apply: "Tamam",
  cancel: "İptal",
  advancedFilterTitle: "Özel Filtre",
  advancedFilterSubtitle: '"{column}" sütunu için koşulları belirleyin:',
  advancedFilterValuePlaceholder: "Değer girin...",
  advancedFilterAnd: "VE (Her İkisi)",
  advancedFilterOr: "VEYA (Herhangi Biri)",
  advancedFilterApply: "Filtreyi Uygula",
  advancedFilterClear: "Filtreyi Temizle",
  opEquals: "Eşittir",
  opNotEquals: "Eşit Değildir",
  opContains: "İçerir",
  opGreater: "Büyüktür",
  opLess: "Küçüktür",
  opGreaterEqual: "Büyük veya Eşittir",
  opLessEqual: "Küçük veya Eşittir",
  sortAsc: "Sırala (A-Z)",
  sortDesc: "Ters Sırala (Z-A)",
  resetSort: "Sıralamayı Sıfırla",
  hideColumn: "Sütunu Gizle",
  columnSelector: "Alan Seçici",
  pageSizeTitle: "Sayfa Boyutu",
  clearAllFilters: "Tüm Filtreleri Temizle",
  resetLayout: "Tablo Düzenini Sıfırla",
  columnSelectorSearchPlaceholder: "Kolon ara...",
  showAllColumns: "Tümünü Göster",
  hideAllColumns: "Tümünü Gizle",
  close: "Kapat",
  exportCsv: "CSV İndir"
};
function fn(t) {
  return t ? { ...de, ...t } : de;
}
const _r = ({
  columnHeader: t,
  uniqueValues: o,
  selectedValues: a,
  onFilterChange: s,
  onOpenAdvancedFilter: m,
  hasAdvancedFilter: i = !1,
  labels: f
}) => {
  const l = V(() => ({ ...de, ...f }), [f]), [d, w] = E(!1), [y, g] = E(""), [C, b] = E([]), N = Y(null), [H, q] = E({}), W = B(() => {
    if (N.current && typeof window < "u") {
      const v = N.current.getBoundingClientRect(), _ = 260, F = Math.max(10, Math.min(v.right - _, window.innerWidth - _ - 10)), Se = window.innerHeight - v.bottom - 16 < 220 && v.top > 280 ? Math.max(10, v.top - Math.min(400, v.top - 16)) : v.bottom + 8;
      q({
        position: "fixed",
        top: `${Se}px`,
        left: `${F}px`,
        width: `${_}px`,
        zIndex: 99999
      });
    }
  }, []), T = (v) => {
    v.preventDefault(), v.stopPropagation(), d || (W(), b(a), g("")), w(!d);
  };
  O(() => {
    if (!d) return;
    window.addEventListener("scroll", W, !0), window.addEventListener("resize", W);
    const v = setTimeout(W, 0), _ = (F) => {
      F.key === "Escape" && w(!1);
    };
    return window.addEventListener("keydown", _), () => {
      window.removeEventListener("scroll", W, !0), window.removeEventListener("resize", W), window.removeEventListener("keydown", _), clearTimeout(v);
    };
  }, [d, W]);
  const D = V(() => {
    if (!y) return o;
    const v = y.toLowerCase();
    return o.filter((_) => String(_).toLowerCase().includes(v));
  }, [o, y]), $ = (v) => {
    b(
      (_) => _.includes(v) ? _.filter((F) => F !== v) : [..._, v]
    );
  }, P = (v) => {
    if (v) {
      const _ = /* @__PURE__ */ new Set([...C, ...D.map((F) => String(F))]);
      b(Array.from(_));
    } else {
      const _ = D.map((F) => String(F));
      b((F) => F.filter((ue) => !_.includes(ue)));
    }
  }, G = D.length > 0 && D.every((v) => C.includes(String(v))), X = (v) => {
    v.preventDefault(), v.stopPropagation(), s(C), w(!1);
  }, U = (v) => {
    v.preventDefault(), v.stopPropagation(), b([]);
  }, S = a.length > 0 || i;
  return /* @__PURE__ */ u("div", { className: "inline-block", onClick: (v) => v.stopPropagation(), children: [
    /* @__PURE__ */ r(
      "button",
      {
        ref: N,
        type: "button",
        onClick: T,
        onPointerDown: (v) => v.stopPropagation(),
        className: `transition-colors p-1 rounded-md hover:bg-slate-100 ${S ? "text-blue-600 bg-blue-50" : "text-slate-400 hover:text-slate-600"}`,
        title: l.filterTooltip,
        children: /* @__PURE__ */ r(lr, { size: 14, className: S ? "fill-current" : "" })
      }
    ),
    d && typeof document < "u" && $e(
      /* @__PURE__ */ u(ct, { children: [
        /* @__PURE__ */ r(
          "div",
          {
            className: "fixed inset-0 z-[99998] bg-black/5",
            onPointerDown: (v) => v.stopPropagation(),
            onClick: (v) => {
              v.preventDefault(), v.stopPropagation(), w(!1);
            }
          }
        ),
        /* @__PURE__ */ u(
          "div",
          {
            style: H,
            onPointerDown: (v) => v.stopPropagation(),
            className: "bg-white rounded-lg shadow-2xl border border-slate-200 flex flex-col max-h-[400px] animate-in fade-in zoom-in duration-150",
            onClick: (v) => v.stopPropagation(),
            children: [
              /* @__PURE__ */ r("div", { className: "px-3 py-2 border-b border-slate-100 bg-slate-50/50 rounded-t-lg", children: /* @__PURE__ */ u("span", { className: "text-[11px] font-bold text-slate-500 uppercase tracking-wider", children: [
                t,
                " ",
                l.filterTitleSuffix
              ] }) }),
              /* @__PURE__ */ r("div", { className: "p-2 border-b border-slate-100", children: /* @__PURE__ */ u("div", { className: "relative", children: [
                /* @__PURE__ */ r(Xe, { size: 14, className: "absolute left-2 top-2.5 text-slate-400" }),
                /* @__PURE__ */ r(
                  "input",
                  {
                    type: "text",
                    placeholder: l.filterSearchPlaceholder,
                    value: y,
                    onChange: (v) => g(v.target.value),
                    className: "w-full pl-8 pr-2 py-1.5 text-sm border border-slate-200 rounded-md focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all",
                    autoFocus: !0
                  }
                )
              ] }) }),
              /* @__PURE__ */ u("div", { className: "overflow-y-auto flex-1 p-2 custom-scrollbar", children: [
                /* @__PURE__ */ u("label", { className: "flex items-center gap-2 px-2 py-2 hover:bg-slate-50 rounded-md cursor-pointer mb-1 border-b border-slate-50 group", children: [
                  /* @__PURE__ */ r(
                    "input",
                    {
                      type: "checkbox",
                      checked: G,
                      onChange: (v) => P(v.target.checked),
                      className: "w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 transition-all"
                    }
                  ),
                  /* @__PURE__ */ r("span", { className: "text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors", children: l.selectAll })
                ] }),
                /* @__PURE__ */ r("div", { className: "space-y-0.5 mt-1", children: D.map((v) => /* @__PURE__ */ u(
                  "label",
                  {
                    className: "flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-md cursor-pointer group transition-colors",
                    children: [
                      /* @__PURE__ */ r(
                        "input",
                        {
                          type: "checkbox",
                          checked: C.includes(String(v)),
                          onChange: () => $(String(v)),
                          className: "w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        }
                      ),
                      /* @__PURE__ */ r("span", { className: "text-sm text-slate-600 group-hover:text-slate-900 truncate", children: v === "" || v === null || v === void 0 ? /* @__PURE__ */ r("em", { className: "text-slate-400 italic", children: l.emptyValue }) : String(v) })
                    ]
                  },
                  String(v)
                )) }),
                D.length === 0 && /* @__PURE__ */ r("div", { className: "text-xs text-slate-500 text-center py-6", children: l.noFilterResults })
              ] }),
              /* @__PURE__ */ u("div", { className: "p-3 border-t border-slate-100 flex flex-col gap-2 bg-slate-50/80 rounded-b-lg", children: [
                m && /* @__PURE__ */ u(
                  "button",
                  {
                    type: "button",
                    onClick: (v) => {
                      v.preventDefault(), v.stopPropagation(), w(!1), m();
                    },
                    className: `flex items-center justify-between w-full px-3 py-1.5 text-[11px] font-bold rounded-md transition-colors group ${i ? "bg-blue-50 text-blue-700" : "text-blue-600 hover:bg-blue-50"}`,
                    children: [
                      /* @__PURE__ */ r("span", { children: l.advancedFilterButton }),
                      /* @__PURE__ */ r(
                        Lt,
                        {
                          size: 14,
                          className: "group-hover:translate-x-0.5 transition-transform"
                        }
                      )
                    ]
                  }
                ),
                /* @__PURE__ */ u("div", { className: "flex justify-between w-full", children: [
                  /* @__PURE__ */ r(
                    "button",
                    {
                      type: "button",
                      onClick: U,
                      className: "px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-md transition-all active:scale-95",
                      children: l.clear
                    }
                  ),
                  /* @__PURE__ */ r(
                    "button",
                    {
                      type: "button",
                      onClick: X,
                      className: "px-4 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow-sm shadow-blue-200 transition-all active:scale-95",
                      children: l.apply
                    }
                  )
                ] })
              ] })
            ]
          }
        )
      ] }),
      document.body
    )
  ] });
}, Or = ({
  isOpen: t,
  onClose: o,
  onApply: a,
  onClear: s,
  currentFilter: m,
  columnHeader: i,
  columnType: f = "text",
  labels: l
}) => {
  const d = V(() => ({ ...de, ...l }), [l]), w = V(
    () => [
      { value: "equals", label: d.opEquals },
      { value: "not_equals", label: d.opNotEquals },
      { value: "contains", label: d.opContains },
      { value: "greater", label: d.opGreater },
      { value: "less", label: d.opLess },
      { value: "greater_equal", label: d.opGreaterEqual },
      { value: "less_equal", label: d.opLessEqual }
    ],
    [d]
  ), [y, g] = E({ operator: "equals", value: "" }), [C, b] = E("AND"), [N, H] = E({ operator: "equals", value: "" });
  if (O(() => {
    t && (m ? (g(m.condition1), b(m.operator), H(m.condition2)) : (g({ operator: "equals", value: "" }), b("AND"), H({ operator: "equals", value: "" })));
  }, [t, m]), O(() => {
    if (!t) return;
    const T = (D) => {
      D.key === "Escape" && (D.stopPropagation(), o());
    };
    return window.addEventListener("keydown", T), () => window.removeEventListener("keydown", T);
  }, [t, o]), !t || typeof document > "u") return null;
  const q = f === "date" ? "date" : f === "number" ? "number" : "text", W = d.advancedFilterSubtitle.replace("{column}", i);
  return $e(
    /* @__PURE__ */ r(
      "div",
      {
        role: "dialog",
        "aria-modal": "true",
        className: "fixed inset-0 z-[99999] flex items-center justify-center bg-black/25 backdrop-blur-sm overflow-y-auto overflow-x-hidden p-4",
        onClick: o,
        children: /* @__PURE__ */ r("div", { className: "relative w-full max-w-md", onClick: (T) => T.stopPropagation(), children: /* @__PURE__ */ u("div", { className: "relative bg-white rounded-xl shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-150", children: [
          /* @__PURE__ */ u("div", { className: "flex justify-between items-center px-5 py-4 border-b border-gray-100", children: [
            /* @__PURE__ */ r("h3", { className: "text-lg font-semibold text-gray-800", children: d.advancedFilterTitle }),
            /* @__PURE__ */ r(
              "button",
              {
                type: "button",
                onClick: o,
                className: "text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full p-1 transition-colors",
                children: /* @__PURE__ */ r(Fe, { size: 20 })
              }
            )
          ] }),
          /* @__PURE__ */ u("div", { className: "p-6 space-y-6", children: [
            /* @__PURE__ */ r("div", { className: "text-sm text-gray-600", children: W }),
            /* @__PURE__ */ u("div", { className: "space-y-4", children: [
              /* @__PURE__ */ u("div", { className: "flex gap-3", children: [
                /* @__PURE__ */ r("div", { className: "w-1/3", children: /* @__PURE__ */ r(
                  "select",
                  {
                    className: "w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all bg-white",
                    value: y.operator,
                    onChange: (T) => g({ ...y, operator: T.target.value }),
                    children: w.map((T) => /* @__PURE__ */ r("option", { value: T.value, children: T.label }, T.value))
                  }
                ) }),
                /* @__PURE__ */ r("div", { className: "flex-1", children: /* @__PURE__ */ r(
                  "input",
                  {
                    type: q,
                    placeholder: d.advancedFilterValuePlaceholder,
                    className: "w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",
                    value: y.value,
                    onChange: (T) => g({ ...y, value: T.target.value })
                  }
                ) })
              ] }),
              /* @__PURE__ */ u("div", { className: "flex items-center justify-center gap-6 py-2", children: [
                /* @__PURE__ */ u("label", { className: "flex items-center gap-2 cursor-pointer group", children: [
                  /* @__PURE__ */ r(
                    "div",
                    {
                      className: `w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${C === "AND" ? "border-primary bg-primary" : "border-gray-300 bg-white group-hover:border-primary/50"}`,
                      children: C === "AND" && /* @__PURE__ */ r("div", { className: "w-2 h-2 bg-white rounded-full" })
                    }
                  ),
                  /* @__PURE__ */ r(
                    "input",
                    {
                      type: "radio",
                      name: "logicOperator",
                      value: "AND",
                      checked: C === "AND",
                      onChange: () => b("AND"),
                      className: "hidden"
                    }
                  ),
                  /* @__PURE__ */ r(
                    "span",
                    {
                      className: `text-sm font-medium transition-colors ${C === "AND" ? "text-primary" : "text-gray-600"}`,
                      children: d.advancedFilterAnd
                    }
                  )
                ] }),
                /* @__PURE__ */ u("label", { className: "flex items-center gap-2 cursor-pointer group", children: [
                  /* @__PURE__ */ r(
                    "div",
                    {
                      className: `w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${C === "OR" ? "border-primary bg-primary" : "border-gray-300 bg-white group-hover:border-primary/50"}`,
                      children: C === "OR" && /* @__PURE__ */ r("div", { className: "w-2 h-2 bg-white rounded-full" })
                    }
                  ),
                  /* @__PURE__ */ r(
                    "input",
                    {
                      type: "radio",
                      name: "logicOperator",
                      value: "OR",
                      checked: C === "OR",
                      onChange: () => b("OR"),
                      className: "hidden"
                    }
                  ),
                  /* @__PURE__ */ r(
                    "span",
                    {
                      className: `text-sm font-medium transition-colors ${C === "OR" ? "text-primary" : "text-gray-600"}`,
                      children: d.advancedFilterOr
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ u("div", { className: "flex gap-3", children: [
                /* @__PURE__ */ r("div", { className: "w-1/3", children: /* @__PURE__ */ r(
                  "select",
                  {
                    className: "w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all bg-white",
                    value: N.operator,
                    onChange: (T) => H({ ...N, operator: T.target.value }),
                    children: w.map((T) => /* @__PURE__ */ r("option", { value: T.value, children: T.label }, T.value))
                  }
                ) }),
                /* @__PURE__ */ r("div", { className: "flex-1", children: /* @__PURE__ */ r(
                  "input",
                  {
                    type: q,
                    placeholder: d.advancedFilterValuePlaceholder,
                    className: "w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",
                    value: N.value,
                    onChange: (T) => H({ ...N, value: T.target.value })
                  }
                ) })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ u("div", { className: "flex justify-between items-center gap-3 px-5 py-4 border-t border-gray-100 bg-gray-50/50 rounded-b-xl", children: [
            /* @__PURE__ */ r("div", { children: s && m && /* @__PURE__ */ r(
              "button",
              {
                type: "button",
                onClick: s,
                className: "px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors",
                children: d.advancedFilterClear
              }
            ) }),
            /* @__PURE__ */ u("div", { className: "flex gap-3", children: [
              /* @__PURE__ */ r(
                "button",
                {
                  type: "button",
                  onClick: o,
                  className: "px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-sm",
                  children: d.cancel
                }
              ),
              /* @__PURE__ */ r(
                "button",
                {
                  type: "button",
                  onClick: () => a({ condition1: y, operator: C, condition2: N }),
                  className: "px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-dark rounded-lg shadow-sm transition-colors ring-offset-2 focus:ring-2 focus:ring-primary",
                  children: d.advancedFilterApply
                }
              )
            ] })
          ] })
        ] }) })
      }
    ),
    document.body
  );
};
function qr({
  id: t,
  children: o,
  className: a,
  style: s,
  disabled: m = !1,
  onHeaderContextMenu: i,
  ...f
}) {
  const {
    attributes: l,
    listeners: d,
    setNodeRef: w,
    transform: y,
    transition: g,
    isDragging: C
  } = Mt({ id: t, disabled: m }), b = {
    ...s,
    transform: _t.Translate.toString(y),
    transition: g,
    opacity: C ? 0.5 : 1,
    position: "sticky",
    top: 0,
    zIndex: C ? 1e3 : 10
  };
  return /* @__PURE__ */ r(
    "th",
    {
      ref: w,
      style: b,
      className: `group relative select-none ${a || ""}`,
      onContextMenu: i,
      ...f,
      children: /* @__PURE__ */ u("div", { className: "flex items-center h-full", children: [
        !m && /* @__PURE__ */ r(
          "div",
          {
            ...l,
            ...d,
            className: "cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-50 hover:!opacity-100 transition-opacity mr-1 flex-shrink-0",
            children: /* @__PURE__ */ r(zt, { size: 14, className: "text-gray-400" })
          }
        ),
        /* @__PURE__ */ r("div", { className: "flex-1 min-w-0", children: o })
      ] })
    }
  );
}
function Vr({ onResizeStart: t, onResize: o, onResizeEnd: a, onDoubleClick: s }) {
  return /* @__PURE__ */ r(
    "div",
    {
      className: "absolute top-0 h-full w-4 cursor-col-resize z-50 select-none touch-none flex justify-center items-center group outline-none",
      style: { touchAction: "none", right: "-8px" },
      onMouseDown: (i) => {
        i.preventDefault(), i.stopPropagation(), t();
        const f = i.clientX, l = (w) => {
          const y = w.clientX - f;
          o(y);
        }, d = (w) => {
          const y = w.clientX - f;
          a(y), document.removeEventListener("mousemove", l), document.removeEventListener("mouseup", d), document.body.style.cursor = "", document.body.style.userSelect = "";
        };
        document.addEventListener("mousemove", l), document.addEventListener("mouseup", d), document.body.style.cursor = "col-resize", document.body.style.userSelect = "none";
      },
      onDoubleClick: s,
      onClick: (i) => i.stopPropagation(),
      children: /* @__PURE__ */ r("div", { className: "w-[3px] h-full rounded-full bg-primary/0 group-hover:bg-primary/50 transition-colors duration-150" })
    }
  );
}
function jr({
  position: t,
  columnId: o,
  columnLabel: a,
  sortable: s = !0,
  isSorted: m = !1,
  sortDirection: i = null,
  onSort: f,
  onResetSort: l,
  onHide: d,
  onOpenColumnSelector: w,
  onClose: y,
  enableColumnVisibility: g = !0,
  pageSize: C,
  pageSizeOptions: b = [50, 100, 200, 500],
  onPageSizeChange: N,
  onClearFilters: H,
  onResetLayout: q,
  labels: W
}) {
  const T = V(() => ({ ...de, ...W }), [W]), D = Y(null);
  return O(() => {
    if (!t) return;
    const $ = (G) => {
      D.current && !D.current.contains(G.target) && y();
    }, P = (G) => {
      G.key === "Escape" && y();
    };
    return document.addEventListener("mousedown", $), window.addEventListener("keydown", P), () => {
      document.removeEventListener("mousedown", $), window.removeEventListener("keydown", P);
    };
  }, [t, y]), O(() => {
    if (t && D.current && typeof window < "u") {
      const $ = D.current.getBoundingClientRect(), P = window.innerWidth, G = window.innerHeight;
      let X = t.x, U = t.y;
      $.right > P && (X = P - $.width - 8), $.bottom > G && (U = G - $.height - 16), X < 0 && (X = 8), U < 0 && (U = 8), D.current.style.left = `${X}px`, D.current.style.top = `${U}px`;
    }
  }, [t]), !t || !o || typeof document > "u" ? null : $e(
    /* @__PURE__ */ u(
      "div",
      {
        ref: D,
        className: "fixed z-[99990] bg-white rounded-lg shadow-2xl border border-gray-200 py-1 min-w-[220px] animate-in fade-in zoom-in-95 duration-100",
        style: {
          top: t.y,
          left: t.x
        },
        children: [
          /* @__PURE__ */ r("div", { className: "px-3 py-2 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white", children: /* @__PURE__ */ r("span", { className: "text-xs font-bold text-gray-800 block truncate", children: a || "Sütun" }) }),
          s && /* @__PURE__ */ u("div", { className: "py-1", children: [
            /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                onClick: () => {
                  f("asc"), y();
                },
                className: `w-full text-left px-3 py-2 text-xs flex items-center gap-2.5 transition-colors ${m && i === "asc" ? "bg-blue-50 text-blue-700 font-semibold" : "text-gray-700 hover:bg-blue-50 hover:text-blue-700"}`,
                children: [
                  /* @__PURE__ */ r(
                    cr,
                    {
                      size: 15,
                      className: m && i === "asc" ? "text-blue-500" : "text-gray-400"
                    }
                  ),
                  T.sortAsc
                ]
              }
            ),
            /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                onClick: () => {
                  f("desc"), y();
                },
                className: `w-full text-left px-3 py-2 text-xs flex items-center gap-2.5 transition-colors ${m && i === "desc" ? "bg-blue-50 text-blue-700 font-semibold" : "text-gray-700 hover:bg-blue-50 hover:text-blue-700"}`,
                children: [
                  /* @__PURE__ */ r(
                    dr,
                    {
                      size: 15,
                      className: m && i === "desc" ? "text-blue-500" : "text-gray-400"
                    }
                  ),
                  T.sortDesc
                ]
              }
            ),
            m && /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                onClick: () => {
                  l(), y();
                },
                className: "w-full text-left px-3 py-2 text-xs text-orange-600 hover:bg-orange-50 flex items-center gap-2.5 transition-colors",
                children: [
                  /* @__PURE__ */ r(ur, { size: 15, className: "text-orange-400" }),
                  T.resetSort
                ]
              }
            )
          ] }),
          g && /* @__PURE__ */ u(ct, { children: [
            s && /* @__PURE__ */ r("div", { className: "my-1 border-t border-gray-100" }),
            /* @__PURE__ */ u("div", { className: "py-1", children: [
              /* @__PURE__ */ u(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    d(), y();
                  },
                  className: "w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-red-50 hover:text-red-700 flex items-center gap-2.5 transition-colors",
                  children: [
                    /* @__PURE__ */ r(Et, { size: 15, className: "text-gray-400" }),
                    T.hideColumn
                  ]
                }
              ),
              /* @__PURE__ */ u(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    w(), y();
                  },
                  className: "w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 flex items-center gap-2.5 transition-colors",
                  children: [
                    /* @__PURE__ */ r(mr, { size: 15, className: "text-gray-400" }),
                    T.columnSelector
                  ]
                }
              )
            ] })
          ] }),
          (N || H || q) && /* @__PURE__ */ u(ct, { children: [
            /* @__PURE__ */ r("div", { className: "my-1 border-t border-gray-100" }),
            /* @__PURE__ */ u("div", { className: "py-1", children: [
              N && /* @__PURE__ */ u("div", { className: "px-3 py-2", children: [
                /* @__PURE__ */ u("span", { className: "text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 mb-2", children: [
                  /* @__PURE__ */ r(fr, { size: 12, className: "text-gray-300" }),
                  " ",
                  T.pageSizeTitle
                ] }),
                /* @__PURE__ */ r("div", { className: "grid grid-cols-4 gap-1", children: b.map(($) => /* @__PURE__ */ r(
                  "button",
                  {
                    type: "button",
                    onClick: () => {
                      N($), y();
                    },
                    className: `py-1 text-[10px] font-bold rounded border transition-colors ${C === $ ? "bg-blue-600 border-blue-600 text-white" : "bg-white border-gray-200 text-gray-600 hover:border-blue-300"}`,
                    children: $ >= 2e3 ? "MAX" : $
                  },
                  $
                )) })
              ] }),
              H && /* @__PURE__ */ u(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    H(), y();
                  },
                  className: "w-full text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors font-medium border-t border-gray-50 mt-1",
                  children: [
                    /* @__PURE__ */ r(pr, { size: 15, className: "text-red-400" }),
                    T.clearAllFilters
                  ]
                }
              ),
              q && /* @__PURE__ */ u(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    q(), y();
                  },
                  className: "w-full text-left px-3 py-2 text-xs text-gray-600 hover:bg-gray-50 flex items-center gap-2.5 transition-colors font-medium",
                  children: [
                    /* @__PURE__ */ r(gr, { size: 15, className: "text-gray-400" }),
                    T.resetLayout
                  ]
                }
              )
            ] })
          ] })
        ]
      }
    ),
    document.body
  );
}
const Hr = ({ columnId: t, columnLabel: o, isVisible: a, emptyValueLabel: s, onToggle: m }) => {
  const { attributes: i, listeners: f, setNodeRef: l, transform: d, transition: w, isDragging: y } = Mt({
    id: `sel-${t}`
  }), g = {
    transform: _t.Transform.toString(d),
    transition: w,
    opacity: y ? 0.5 : 1,
    zIndex: y ? 10 : "auto"
  };
  return t === "actions" ? null : /* @__PURE__ */ u(
    "div",
    {
      ref: l,
      style: g,
      className: `flex items-center gap-2 px-2 py-1.5 rounded text-xs transition-colors ${y ? "bg-blue-50 shadow" : "hover:bg-gray-50"}`,
      children: [
        /* @__PURE__ */ r(
          "span",
          {
            className: "cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 flex-shrink-0",
            ...i,
            ...f,
            children: /* @__PURE__ */ r(zt, { size: 14 })
          }
        ),
        /* @__PURE__ */ u("label", { className: "flex items-center gap-2 cursor-pointer flex-1 min-w-0 select-none", children: [
          /* @__PURE__ */ r(
            "input",
            {
              type: "checkbox",
              checked: a,
              onChange: () => m(t),
              className: "w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer accent-blue-600"
            }
          ),
          /* @__PURE__ */ r("span", { className: `truncate ${a ? "text-gray-800 font-medium" : "text-gray-400 line-through"}`, children: o || s })
        ] }),
        a ? /* @__PURE__ */ r(yr, { size: 12, className: "text-blue-500 flex-shrink-0" }) : /* @__PURE__ */ r(Et, { size: 12, className: "text-gray-300 flex-shrink-0" })
      ]
    }
  );
};
function Wr({
  isOpen: t,
  onClose: o,
  columns: a,
  hiddenColumns: s,
  onToggleColumn: m,
  onShowAll: i,
  onHideAll: f,
  columnOrder: l,
  onColumnOrderChange: d,
  anchorRef: w,
  position: y,
  locale: g = "tr-TR",
  labels: C
}) {
  const b = V(() => ({ ...de, ...C }), [C]), [N, H] = E(""), [q, W] = E(null), [T, D] = E(!1), $ = Y(null), P = Y(null), G = Dt(dt(Ft, { activationConstraint: { distance: 3 } }));
  O(() => {
    t && y && typeof window < "u" ? W({
      x: Math.max(12, Math.min(y.x, window.innerWidth - 320)),
      y: Math.max(20, Math.min(y.y, window.innerHeight - 480))
    }) : t || (W(null), D(!1));
  }, [t, y]);
  const X = B((p) => {
    if (!P.current) return;
    const R = p.clientX - P.current.startX, M = p.clientY - P.current.startY;
    W({
      x: P.current.initialPanelX + R,
      y: P.current.initialPanelY + M
    });
  }, []), U = B(() => {
    P.current = null, D(!1), window.removeEventListener("mousemove", X), window.removeEventListener("mouseup", U), document.body.style.userSelect = "";
  }, [X]), S = (p) => {
    p.target.closest("button") || p.target.closest("input") || q && (p.preventDefault(), D(!0), P.current = {
      startX: p.clientX,
      startY: p.clientY,
      initialPanelX: q.x,
      initialPanelY: q.y
    }, window.addEventListener("mousemove", X), window.addEventListener("mouseup", U), document.body.style.userSelect = "none");
  };
  O(() => {
    const p = (M) => {
      T || $.current && !$.current.contains(M.target) && (!w?.current || !w.current.contains(M.target)) && o();
    }, R = (M) => {
      M.key === "Escape" && o();
    };
    return t && (document.addEventListener("mousedown", p), window.addEventListener("keydown", R)), () => {
      document.removeEventListener("mousedown", p), window.removeEventListener("keydown", R), window.removeEventListener("mousemove", X), window.removeEventListener("mouseup", U);
    };
  }, [t, o, w, T, X, U]), O(() => {
    t && H("");
  }, [t]);
  const v = V(() => [...l].map((p) => a.find((R) => R.id === p)).filter((p) => !!p), [a, l]), _ = V(() => v.filter((p) => p.id === "actions" ? !1 : N ? (p.header || "").toString().toLocaleLowerCase(g).includes(N.toLocaleLowerCase(g)) : !0), [v, N, g]), F = V(() => _.map((p) => `sel-${p.id}`), [_]), ue = B(
    (p) => {
      const { active: R, over: M } = p;
      if (!M || R.id === M.id) return;
      const ee = String(R.id).replace("sel-", ""), he = String(M.id).replace("sel-", ""), Ce = l.indexOf(ee), ie = l.indexOf(he);
      Ce !== -1 && ie !== -1 && d(ut(l, Ce, ie));
    },
    [l, d]
  ), Se = a.filter((p) => !s.includes(p.id) && p.id !== "actions").length, Ke = a.filter((p) => p.id !== "actions").length;
  if (!t) return null;
  const Ye = q ? {
    position: "fixed",
    top: q.y,
    left: q.x,
    zIndex: 99995
  } : {
    position: "absolute",
    right: 0,
    top: "100%",
    zIndex: 99995
  }, L = /* @__PURE__ */ u(
    "div",
    {
      ref: $,
      onMouseDown: (p) => p.stopPropagation(),
      className: `bg-white rounded-xl shadow-2xl border border-gray-200 w-[300px] flex flex-col overflow-hidden ${T ? "shadow-blue-200/50 scale-[1.01]" : "animate-in fade-in zoom-in duration-200"} transition-transform`,
      style: { ...Ye, maxHeight: "85vh" },
      children: [
        /* @__PURE__ */ u(
          "div",
          {
            onMouseDown: S,
            className: `flex items-center justify-between px-3 py-2.5 border-b border-gray-100 select-none ${T ? "bg-blue-50" : "bg-gray-50"} ${q ? "cursor-grab active:cursor-grabbing" : ""} transition-colors`,
            children: [
              /* @__PURE__ */ u("div", { className: "flex items-center gap-2 pointer-events-none", children: [
                /* @__PURE__ */ r(hr, { size: 15, className: T ? "text-blue-600 animate-pulse" : "text-blue-600" }),
                /* @__PURE__ */ r("span", { className: "text-xs font-bold text-gray-800 tracking-tight", children: b.columnSelector }),
                /* @__PURE__ */ u("span", { className: "text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full font-bold", children: [
                  Se,
                  "/",
                  Ke
                ] })
              ] }),
              /* @__PURE__ */ r(
                "button",
                {
                  type: "button",
                  onClick: (p) => {
                    p.stopPropagation(), o();
                  },
                  className: "text-gray-400 hover:text-gray-600 transition-colors bg-white border border-transparent hover:border-gray-200 p-1 rounded-md",
                  children: /* @__PURE__ */ r(Fe, { size: 14 })
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ r("div", { className: "overflow-y-auto custom-scrollbar flex-1 flex flex-col min-h-0 bg-white", children: /* @__PURE__ */ u("div", { className: "p-1 flex flex-col", children: [
          /* @__PURE__ */ r("div", { className: "px-2 py-1.5", children: /* @__PURE__ */ u("div", { className: "relative", children: [
            /* @__PURE__ */ r(
              Xe,
              {
                size: 13,
                className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              }
            ),
            /* @__PURE__ */ r(
              "input",
              {
                type: "text",
                value: N,
                onChange: (p) => H(p.target.value),
                placeholder: b.columnSelectorSearchPlaceholder,
                className: "w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-md outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 placeholder:text-gray-400"
              }
            ),
            N && /* @__PURE__ */ r(
              "button",
              {
                type: "button",
                onClick: () => H(""),
                className: "absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600",
                children: /* @__PURE__ */ r(Fe, { size: 12 })
              }
            )
          ] }) }),
          !N && /* @__PURE__ */ u("div", { className: "flex gap-2 px-2 py-1 mb-1", children: [
            /* @__PURE__ */ r(
              "button",
              {
                type: "button",
                onClick: i,
                className: "flex-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-md hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-colors text-gray-600",
                children: b.showAllColumns
              }
            ),
            /* @__PURE__ */ r(
              "button",
              {
                type: "button",
                onClick: f,
                className: "flex-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-md hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-colors text-gray-600",
                children: b.hideAllColumns
              }
            )
          ] }),
          /* @__PURE__ */ u("div", { className: "px-1 py-1", children: [
            /* @__PURE__ */ r($t, { sensors: G, collisionDetection: zr, onDragEnd: ue, children: /* @__PURE__ */ r(Pt, { items: F, strategy: $r, children: _.map((p) => /* @__PURE__ */ r(
              Hr,
              {
                columnId: p.id,
                columnLabel: p.header,
                isVisible: !s.includes(p.id),
                emptyValueLabel: b.emptyValue,
                onToggle: m
              },
              p.id
            )) }) }),
            _.length === 0 && /* @__PURE__ */ r("div", { className: "text-center text-gray-400 text-xs py-10 italic border border-dashed border-gray-200 rounded-lg mx-2 my-2", children: b.noFilterResults })
          ] })
        ] }) }),
        /* @__PURE__ */ r("div", { className: "p-2 border-t border-gray-100 bg-gray-50 flex justify-center", children: /* @__PURE__ */ r(
          "button",
          {
            type: "button",
            onClick: o,
            className: "text-[10px] font-bold text-gray-500 hover:text-gray-700 uppercase tracking-wider",
            children: b.close
          }
        ) })
      ]
    }
  );
  return q && typeof document < "u" ? $e(L, document.body) : L;
}
function Gr({
  columns: t,
  hiddenColumns: o,
  onToggleColumn: a,
  onShowAll: s,
  onHideAll: m,
  labels: i
}) {
  const f = V(() => ({ ...de, ...i }), [i]), [l, d] = E(!1), [w, y] = E(""), g = Y(null);
  O(() => {
    function b(N) {
      g.current && !g.current.contains(N.target) && d(!1);
    }
    return document.addEventListener("mousedown", b), () => document.removeEventListener("mousedown", b);
  }, []);
  const C = t.filter(
    (b) => b.id !== "actions" && b.header.toLowerCase().includes(w.toLowerCase())
  );
  return /* @__PURE__ */ u("div", { className: "relative", ref: g, children: [
    /* @__PURE__ */ r(
      "button",
      {
        type: "button",
        onClick: () => d(!l),
        className: "p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200",
        title: f.columnSelector,
        "aria-label": f.columnSelector,
        children: /* @__PURE__ */ r(br, { size: 18 })
      }
    ),
    l && /* @__PURE__ */ u("div", { className: "absolute right-0 top-full mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50 flex flex-col max-h-[400px]", children: [
      /* @__PURE__ */ r("div", { className: "p-3 border-b border-gray-200", children: /* @__PURE__ */ u("div", { className: "relative", children: [
        /* @__PURE__ */ r(
          "input",
          {
            type: "text",
            placeholder: f.columnSelectorSearchPlaceholder,
            value: w,
            onChange: (b) => y(b.target.value),
            className: "w-full pl-8 pr-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-primary/50 outline-none"
          }
        ),
        /* @__PURE__ */ r(Xe, { className: "absolute left-2.5 top-2 text-gray-400", size: 14 })
      ] }) }),
      /* @__PURE__ */ u("div", { className: "flex gap-2 p-2 border-b border-gray-200 bg-gray-50", children: [
        /* @__PURE__ */ r(
          "button",
          {
            type: "button",
            onClick: s,
            className: "flex-1 text-xs px-2 py-1.5 bg-white border border-gray-300 rounded hover:bg-gray-50 text-gray-700",
            children: f.showAllColumns
          }
        ),
        /* @__PURE__ */ r(
          "button",
          {
            type: "button",
            onClick: m,
            className: "flex-1 text-xs px-2 py-1.5 bg-white border border-gray-300 rounded hover:bg-gray-50 text-gray-700",
            children: f.hideAllColumns
          }
        )
      ] }),
      /* @__PURE__ */ u("div", { className: "overflow-y-auto flex-1 p-2 space-y-1", children: [
        C.map((b) => {
          const N = !o.includes(b.id);
          return /* @__PURE__ */ u(
            "label",
            {
              className: "flex items-center gap-2 px-2 py-1.5 hover:bg-gray-50 rounded cursor-pointer select-none",
              children: [
                /* @__PURE__ */ r(
                  "div",
                  {
                    className: `w-4 h-4 rounded border flex items-center justify-center transition-colors ${N ? "bg-primary border-primary text-white" : "border-gray-300 bg-white"}`,
                    children: N && /* @__PURE__ */ r(xr, { size: 12 })
                  }
                ),
                /* @__PURE__ */ r(
                  "input",
                  {
                    type: "checkbox",
                    className: "hidden",
                    checked: N,
                    onChange: () => a(b.id)
                  }
                ),
                /* @__PURE__ */ r("span", { className: "text-sm text-gray-700 truncate", children: b.header })
              ]
            },
            b.id
          );
        }),
        C.length === 0 && /* @__PURE__ */ r("div", { className: "p-4 text-center text-sm text-gray-500", children: f.noFilterResults })
      ] })
    ] })
  ] });
}
const Rr = ({
  groupedColumns: t,
  allColumns: o,
  onRemoveGroup: a,
  placeholderText: s = "Gruplamak için sütun başlığını buraya sürükleyin"
}) => {
  const { setNodeRef: m, isOver: i } = Er({
    id: "grouping-zone"
  });
  return /* @__PURE__ */ u(
    "div",
    {
      ref: m,
      className: `flex flex-wrap items-center gap-2 p-3 rounded-lg border-2 border-dashed transition-colors min-h-[52px] ${i ? "border-primary bg-primary/5" : "border-gray-300 bg-gray-50"}`,
      children: [
        t.length === 0 && /* @__PURE__ */ r("span", { className: "text-sm font-medium text-gray-500 mr-2", children: s }),
        t.map((f) => {
          const d = o.find((w) => w.id === f)?.header || f;
          return /* @__PURE__ */ u(
            "div",
            {
              className: "flex items-center bg-white border border-gray-300 shadow-sm rounded-full px-3 py-1 text-sm text-gray-700 animate-in fade-in zoom-in duration-200",
              children: [
                /* @__PURE__ */ r("span", { className: "font-medium mr-2", children: d }),
                /* @__PURE__ */ r(
                  "button",
                  {
                    type: "button",
                    onClick: () => a(f),
                    className: "p-0.5 hover:bg-gray-100 rounded-full text-gray-400 hover:text-red-500 transition-colors",
                    children: /* @__PURE__ */ r(Fe, { size: 14 })
                  }
                )
              ]
            },
            f
          );
        })
      ]
    }
  );
}, Br = ({
  onEdit: t,
  onDelete: o,
  editLabel: a = "Düzenle",
  deleteLabel: s = "Sil"
}) => {
  const [m, i] = E(!1), f = Y(null), l = Y(null), [d, w] = E({ top: 0, left: 0 }), y = B(() => {
    if (!f.current) return;
    const g = f.current.getBoundingClientRect(), C = 144, b = (t ? 40 : 0) + (o ? 40 : 0) + 12, N = Math.max(8, Math.min(g.right - C, window.innerWidth - C - 8)), q = window.innerHeight - g.bottom < b + 12 ? Math.max(8, g.top - b - 4) : g.bottom + 4;
    w({ top: q, left: N });
  }, [t, o]);
  return O(() => {
    if (!m) return;
    y();
    const g = (b) => {
      const N = b.target;
      l.current && !l.current.contains(N) && f.current && !f.current.contains(N) && i(!1);
    }, C = () => y();
    return document.addEventListener("mousedown", g), window.addEventListener("scroll", C, !0), window.addEventListener("resize", C), () => {
      document.removeEventListener("mousedown", g), window.removeEventListener("scroll", C, !0), window.removeEventListener("resize", C);
    };
  }, [m, y]), !t && !o ? null : /* @__PURE__ */ u("div", { className: "relative inline-block text-left", children: [
    /* @__PURE__ */ r(
      "button",
      {
        ref: f,
        type: "button",
        onClick: (g) => {
          g.stopPropagation(), i((C) => !C);
        },
        className: "flex items-center justify-center rounded-lg transition-colors focus:outline-none w-9 h-9 md:w-8 md:h-8 hover:bg-gray-100 text-gray-500",
        children: /* @__PURE__ */ r(vr, { size: 18 })
      }
    ),
    m && typeof document < "u" && $e(
      /* @__PURE__ */ r(
        "div",
        {
          ref: l,
          style: { position: "fixed", top: d.top, left: d.left, zIndex: 99999 },
          onClick: (g) => g.stopPropagation(),
          className: "w-36 rounded-xl bg-white shadow-xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in duration-100 origin-top-right",
          children: /* @__PURE__ */ u("div", { className: "py-1", children: [
            t && /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                onClick: (g) => {
                  g.stopPropagation(), i(!1), t();
                },
                className: "flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors text-left font-medium",
                children: [
                  /* @__PURE__ */ r(wr, { size: 16 }),
                  a
                ]
              }
            ),
            o && /* @__PURE__ */ u(
              "button",
              {
                type: "button",
                onClick: (g) => {
                  g.stopPropagation(), i(!1), o();
                },
                className: "flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left font-medium",
                children: [
                  /* @__PURE__ */ r(Nr, { size: 16 }),
                  s
                ]
              }
            )
          ] })
        }
      ),
      document.body
    )
  ] });
};
function Xr(t, o) {
  return t.id ? t.id : typeof t.accessor == "string" ? t.accessor : t.header ? t.header : `col-${o}`;
}
function ge(t, o, a) {
  if (typeof a == "function") {
    const s = a(t);
    if (s != null) return s;
  } else if (a && t && typeof t == "object") {
    const s = t[a];
    if (typeof s == "string" || typeof s == "number") return s;
  } else if (t && typeof t == "object" && "id" in t) {
    const s = t.id;
    if (typeof s == "string" || typeof s == "number") return s;
  }
  return `row-${o}`;
}
function Ur(t, o) {
  if (!t || typeof t != "object") return;
  const a = t;
  if (o in a) return a[o];
  if (!o.includes(".")) return;
  let s = a;
  for (const m of o.split(".")) {
    if (s == null || typeof s != "object")
      return;
    s = s[m];
  }
  return s;
}
function Ot(t, o) {
  if (typeof o.accessor == "function")
    return o.accessor(t);
  if (typeof o.accessor == "string")
    return Ur(t, o.accessor);
}
function Ue(t, o) {
  if (o.filterValue) return o.filterValue(t);
  if (o.sortValue) return o.sortValue(t);
  const a = Ot(t, o);
  if (a == null || typeof a == "string" || typeof a == "number" || typeof a == "boolean" || a instanceof Date)
    return a;
}
function At(t, o) {
  return o.sortValue ? o.sortValue(t) : Ue(t, o);
}
function Ne(t, o, a) {
  const s = Ue(t, o);
  return s == null ? "" : o.dataType === "boolean" || typeof s == "boolean" ? s === !0 || s === "true" || s === 1 || s === "1" ? a?.booleanTrue ?? "Evet" : a?.booleanFalse ?? "Hayır" : s instanceof Date ? isNaN(s.getTime()) ? "" : s.toISOString() : String(s);
}
function Kr(t) {
  return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function Be(t) {
  if (t == null || t === "") return null;
  if (t instanceof Date)
    return isNaN(t.getTime()) ? null : t.getTime();
  const o = String(t).trim();
  if (!o) return null;
  const a = o.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (a) {
    const i = Number(a[1]), f = Number(a[2]) - 1, l = Number(a[3]), d = Number(a[4] || 0), w = Number(a[5] || 0), y = Number(a[6] || 0), g = new Date(l, f, i, d, w, y);
    return g.getFullYear() === l && g.getMonth() === f && g.getDate() === i ? g.getTime() : null;
  }
  const s = o.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (s) {
    const i = Number(s[1]), f = Number(s[2]) - 1, l = Number(s[3]), d = new Date(i, f, l);
    return isNaN(d.getTime()) ? null : d.getTime();
  }
  const m = Date.parse(o);
  return isNaN(m) ? null : m;
}
function Tt(t) {
  const o = Be(t);
  if (o === null) return null;
  const a = new Date(o), s = a.getFullYear(), m = String(a.getMonth() + 1).padStart(2, "0"), i = String(a.getDate()).padStart(2, "0");
  return `${s}-${m}-${i}`;
}
function Yr(t, o = "tr-TR") {
  const a = Be(t);
  return a === null ? null : new Date(a).toLocaleDateString(o);
}
function Zr(t, o = "tr-TR") {
  if (t == null || t === "") return null;
  const a = typeof t == "number" ? t : parseFloat(String(t));
  return isNaN(a) ? null : new Intl.NumberFormat(o, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(a);
}
function Re(t, o, a = "text", s = "tr-TR") {
  const m = o.value ?? "", i = o.operator;
  if (!m && i !== "not_equals" && i !== "equals" || !m && (i === "equals" || i === "not_equals") && i === "equals")
    return !0;
  if (a === "number") {
    const d = typeof t == "number" ? t : parseFloat(String(t ?? "").replace(",", ".")), w = parseFloat(m.replace(",", "."));
    if (isNaN(d) || isNaN(w)) return !1;
    switch (i) {
      case "equals":
        return d === w;
      case "not_equals":
        return d !== w;
      case "greater":
        return d > w;
      case "less":
        return d < w;
      case "greater_equal":
        return d >= w;
      case "less_equal":
        return d <= w;
      case "contains":
        return String(d).includes(m);
      default:
        return !0;
    }
  }
  if (a === "date") {
    const d = Tt(t), w = Tt(m);
    if (!d || !w)
      return i === "contains" ? String(t ?? "").toLocaleLowerCase(s).includes(m.toLocaleLowerCase(s)) : i === "not_equals";
    switch (i) {
      case "equals":
        return d === w;
      case "not_equals":
        return d !== w;
      case "greater":
        return d > w;
      case "less":
        return d < w;
      case "greater_equal":
        return d >= w;
      case "less_equal":
        return d <= w;
      case "contains":
        return d.includes(w);
      default:
        return !0;
    }
  }
  const f = String(t ?? "").toLocaleLowerCase(s), l = m.toLocaleLowerCase(s);
  switch (i) {
    case "equals":
      return f === l;
    case "not_equals":
      return f !== l;
    case "contains":
      return f.includes(l);
    case "greater":
      return f.localeCompare(l, s) > 0;
    case "less":
      return f.localeCompare(l, s) < 0;
    case "greater_equal":
      return f.localeCompare(l, s) >= 0;
    case "less_equal":
      return f.localeCompare(l, s) <= 0;
    default:
      return !0;
  }
}
function Jr(t, o, a = "text", s = "tr-TR") {
  const m = o.condition1.value !== "" || o.condition1.operator === "not_equals", i = o.condition2.value !== "";
  if (!m && !i) return !0;
  if (m && !i) return Re(t, o.condition1, a, s);
  if (!m && i) return Re(t, o.condition2, a, s);
  const f = Re(t, o.condition1, a, s), l = Re(t, o.condition2, a, s);
  return o.operator === "AND" ? f && l : f || l;
}
function Qr(t, o, a, s, m = "tr-TR") {
  const i = a === "asc" ? 1 : -1, f = t == null || t === "", l = o == null || o === "";
  if (f && l) return 0;
  if (f) return 1;
  if (l) return -1;
  if (s === "number" || typeof t == "number" && typeof o == "number") {
    const b = typeof t == "number" ? t : parseFloat(String(t)), N = typeof o == "number" ? o : parseFloat(String(o));
    if (!isNaN(b) && !isNaN(N))
      return (b - N) * i;
  }
  if (s === "date") {
    const b = Be(t), N = Be(o);
    if (b !== null && N !== null)
      return (b - N) * i;
  }
  if (s === "boolean")
    return ((t === !0 || t === "true" || t === 1 || t === "1" ? 1 : 0) - (o === !0 || o === "true" || o === 1 || o === "1" ? 1 : 0)) * i;
  const d = String(t).trim(), w = String(o).trim(), y = Number(d), g = Number(w);
  if (d !== "" && w !== "" && !isNaN(y) && !isNaN(g))
    return (y - g) * i;
  const C = (b) => /^\d{2}\.\d{2}\.\d{4}$/.test(b);
  if (C(d) && C(w)) {
    const b = (N) => N.split(".").reverse().join("-");
    return b(d).localeCompare(b(w)) * i;
  }
  return d.localeCompare(w, m, { sensitivity: "base" }) * i;
}
function Ir(t, o, a = "export.csv", s) {
  if (typeof window > "u" || typeof document > "u") return;
  const m = o.filter((C) => C.id !== "actions"), i = (C) => {
    const b = /[;"\n\r,]/.test(C), N = C.replace(/"/g, '""');
    return b ? `"${N}"` : N;
  }, f = m.map((C) => i(C.header)).join(";"), l = t.map(
    (C) => m.map((b) => i(Ne(C, b, s))).join(";")
  ), d = "\uFEFF" + [f, ...l].join(`\r
`), w = new Blob([d], { type: "text/csv;charset=utf-8;" }), y = URL.createObjectURL(w), g = document.createElement("a");
  g.href = y, g.download = a.endsWith(".csv") ? a : `${a}.csv`, document.body.appendChild(g), g.click(), document.body.removeChild(g), URL.revokeObjectURL(y);
}
const en = "\0", qt = (t, o, a, s = "(Boş)") => {
  if (!o || o.length === 0)
    return t.map((y) => ({
      type: "data",
      level: 0,
      expanded: !0,
      data: y
    }));
  const m = /* @__PURE__ */ new Map(), i = o[0], f = a.find((y) => y.id === i), l = f?.header || i;
  t.forEach((y) => {
    let g = "";
    f ? g = Ue(y, f) : y && typeof y == "object" && (g = y[i]);
    const C = g == null || g === "" ? s : String(g), b = m.get(C);
    b ? b.push(y) : m.set(C, [y]);
  });
  const d = [], w = o.slice(1);
  return m.forEach((y, g) => {
    const C = {
      type: "group",
      level: 0,
      expanded: !0,
      groupKey: `${i}=${g}`,
      groupValue: g,
      columnName: l,
      itemCount: y.length
    };
    d.push(C);
    let b = [];
    w.length > 0 ? b = qt(y, w, a, s) : b = y.map((N) => ({
      type: "data",
      level: 0,
      expanded: !0,
      data: N
    })), b.forEach((N) => {
      N.level = (N.level || 0) + 1, N.type === "group" && N.groupKey && (N.groupKey = `${i}=${g}${en}${N.groupKey}`);
    }), d.push(...b);
  }), d;
}, tn = (t, o) => {
  const a = [];
  let s = -1;
  for (const m of t) {
    if (s > -1) {
      if (m.level > s)
        continue;
      s = -1;
    }
    a.push(m), m.type === "group" && m.groupKey && !o.has(m.groupKey) && (s = m.level);
  }
  return a;
};
function rn(t, o, a, s, m = "(Boş)") {
  return V(() => {
    if (!t || t.length === 0)
      return [];
    if (!a || a.length === 0)
      return t.map((f) => ({
        type: "data",
        level: 0,
        expanded: !0,
        data: f
      }));
    const i = qt(t, a, o, m);
    return tn(i, s);
  }, [t, o, a, s, m]);
}
const nn = [
  "page_size",
  "column_widths",
  "column_order",
  "hidden_columns",
  "grouped_columns",
  "expanded_groups"
];
function j(t, o) {
  return t ? `datatable_${t}_${o}` : null;
}
function mt(t) {
  if (!t || typeof window > "u") return null;
  try {
    return window.localStorage.getItem(t);
  } catch {
    return null;
  }
}
function I(t) {
  const o = mt(t);
  if (!o) return null;
  try {
    return JSON.parse(o);
  } catch {
    return null;
  }
}
function Vt(t, o) {
  if (!(!t || typeof window > "u"))
    try {
      window.localStorage.setItem(t, o);
    } catch {
    }
}
function De(t, o) {
  try {
    Vt(t, JSON.stringify(o));
  } catch {
  }
}
function on(t) {
  if (!(!t || typeof window > "u"))
    for (const o of nn) {
      const a = j(t, o);
      if (a)
        try {
          window.localStorage.removeItem(a);
        } catch {
        }
    }
}
function pn({
  data: t,
  columns: o,
  isLoading: a = !1,
  onRowClick: s,
  onRowDoubleClick: m,
  selectedRowId: i,
  rowKey: f,
  tableId: l,
  enableColumnReorder: d = !0,
  enableColumnResizing: w = !0,
  enableGrouping: y = !0,
  enableColumnVisibility: g = !0,
  enableKeyboardShortcuts: C = !0,
  enableSearch: b = !0,
  enablePagination: N = !0,
  enableExport: H = !1,
  exportFileName: q = "export.csv",
  groupingZoneText: W,
  onGroupChange: T,
  onVisibilityChange: D,
  onRowEdit: $,
  onRowDelete: P,
  onNew: G,
  newButtonLabel: X,
  toolbarExtra: U,
  pagination: S,
  defaultPageSize: v = 50,
  pageSizeOptions: _ = [50, 100, 200, 500],
  locale: F = "tr-TR",
  labels: ue,
  emptyMessage: Se,
  className: Ke = "",
  maxHeight: Ye = "calc(100vh - 280px)"
}) {
  const L = V(() => ({ ...de, ...ue }), [ue]), p = V(() => {
    const e = o.map((n, c) => ({
      ...n,
      id: Xr(n, c)
    }));
    return ($ || P) && e.push({
      header: L.actionsHeader,
      id: "actions",
      accessor: "id",
      minWidth: 90,
      width: 100,
      className: "text-center",
      sortable: !1,
      filterable: !1,
      resizable: !1,
      draggable: !1,
      groupable: !1,
      render: (n) => /* @__PURE__ */ r(
        Br,
        {
          onEdit: $ ? () => $(n) : void 0,
          onDelete: P ? () => P(n) : void 0,
          editLabel: L.editAction,
          deleteLabel: L.deleteAction
        }
      )
    }), e;
  }, [o, $, P, L.actionsHeader, L.editAction, L.deleteAction]), R = V(
    () => p.filter((e) => e.isVisible === !1).map((e) => e.id),
    [p]
  ), [M, ee] = E(S?.searchTerm || ""), [he, Ce] = E(null), [ie, Ze] = E(S?.filters || {}), [te, Me] = E(S?.sort || null), [ke, Je] = E({}), [Pe, _e] = E(null), [jt, ft] = E(S?.currentPage || 1), [Oe, qe] = E(() => {
    const e = mt(j(l, "page_size"));
    if (e) {
      const n = parseInt(e, 10);
      if (!isNaN(n) && n > 0 && n <= 2e3) return n;
    }
    return v;
  }), [ye, Ae] = E(() => {
    const e = I(j(l, "column_order")), n = p.map((c) => c.id);
    if (Array.isArray(e) && e.length > 0) {
      const c = e.filter((A) => n.includes(A)), k = n.filter((A) => !c.includes(A));
      return [...c, ...k];
    }
    return n;
  }), [be, Te] = E(() => I(j(l, "column_widths")) || {}), [re, Qe] = E(() => {
    const e = I(j(l, "hidden_columns"));
    return Array.isArray(e) ? e : R;
  }), [Z, Ie] = E(() => {
    const e = I(j(l, "grouped_columns"));
    return Array.isArray(e) ? e : [];
  }), [Ve, xe] = E(() => {
    const e = I(j(l, "expanded_groups"));
    return Array.isArray(e) ? new Set(e.map(String)) : e && typeof e == "object" ? new Set(Object.keys(e)) : /* @__PURE__ */ new Set();
  }), et = Y(null), [ne, pt] = E(null), [tt, gt] = E(!1), [Ht, Wt] = E(
    void 0
  );
  O(() => {
    S?.serverSide && S.searchTerm !== void 0 && S.searchTerm !== M && ee(S.searchTerm);
  }, [S?.serverSide, S?.searchTerm]), O(() => {
    S?.serverSide && S.filters !== void 0 && Ze(S.filters);
  }, [S?.serverSide, S?.filters]), O(() => {
    S?.serverSide && S.sort !== void 0 && Me(S.sort);
  }, [S?.serverSide, S?.sort]);
  const ht = Y(!1), rt = Y(S?.onSearchChange);
  rt.current = S?.onSearchChange, O(() => {
    if (!S?.serverSide || !rt.current) return;
    if (!ht.current) {
      ht.current = !0;
      return;
    }
    const e = setTimeout(() => {
      rt.current?.(M);
    }, 300);
    return () => clearTimeout(e);
  }, [M, S?.serverSide]), O(() => {
    const e = p.map((n) => n.id);
    Ae((n) => {
      const c = n.filter((x) => e.includes(x)), k = e.filter((x) => !c.includes(x)), A = [...c, ...k];
      return A.length === n.length && A.every((x, h) => x === n[h]) ? n : A;
    });
  }, [p]);
  const yt = Y(l);
  O(() => {
    if (yt.current === l) return;
    yt.current = l;
    const e = I(j(l, "column_widths"));
    Te(e || {});
    const n = I(j(l, "column_order")), c = p.map((z) => z.id);
    if (Array.isArray(n) && n.length > 0) {
      const z = n.filter((ze) => c.includes(ze)), J = c.filter((ze) => !z.includes(ze));
      Ae([...z, ...J]);
    } else
      Ae(c);
    const k = I(j(l, "hidden_columns"));
    Qe(Array.isArray(k) ? k : R);
    const A = I(j(l, "grouped_columns"));
    Ie(Array.isArray(A) ? A : []);
    const x = I(j(l, "expanded_groups"));
    Array.isArray(x) ? xe(new Set(x.map(String))) : xe(x && typeof x == "object" ? new Set(Object.keys(x)) : /* @__PURE__ */ new Set());
    const h = mt(j(l, "page_size"));
    if (h) {
      const z = parseInt(h, 10);
      qe(!isNaN(z) && z > 0 && z <= 2e3 ? z : v);
    } else
      qe(v);
  }, [l, p, R, v]);
  const bt = B(
    (e) => {
      De(j(l, "column_widths"), e);
    },
    [l]
  ), xt = B(
    (e) => {
      Ae(e), De(j(l, "column_order"), e);
    },
    [l]
  );
  O(() => {
    Vt(j(l, "page_size"), String(Oe));
  }, [Oe, l]), O(() => {
    De(j(l, "expanded_groups"), Array.from(Ve));
  }, [Ve, l]);
  const me = B(
    (e) => {
      if (Qe(e), De(j(l, "hidden_columns"), e), D) {
        const n = {};
        p.forEach((c) => {
          n[c.id] = !e.includes(c.id);
        }), D(n);
      }
    },
    [l, D, p]
  ), nt = B(
    (e) => {
      Ie(e), xe(/* @__PURE__ */ new Set()), De(j(l, "grouped_columns"), e), T?.(e);
    },
    [l, T]
  ), Gt = B(() => {
    if (on(l), Te({}), Ae(p.map((e) => e.id)), Qe(R), Ie([]), xe(/* @__PURE__ */ new Set()), qe(v), T?.([]), D) {
      const e = {};
      p.forEach((n) => {
        e[n.id] = !R.includes(n.id);
      }), D(e);
    }
  }, [l, p, R, v, T, D]), Rt = Dt(
    dt(Ft, {
      activationConstraint: { distance: 8 }
    }),
    dt(Dr, {
      coordinateGetter: Mr
    })
  ), ot = V(() => {
    const e = new Map(p.map((n) => [n.id, n]));
    return ye.map((n) => e.get(n)).filter(Boolean);
  }, [ye, p]), fe = V(() => g ? ot.filter((e) => !re.includes(e.id)) : ot, [ot, re, g]), Bt = B(() => {
    ee(""), Ze({}), Je({}), Ce(null), S?.serverSide && (S.onSearchChange?.(""), S.onFiltersChange?.({}));
  }, [S]), st = B(
    (e) => {
      if (re.includes(e))
        me(re.filter((c) => c !== e));
      else {
        if (p.filter(
          (k) => k.id !== "actions" && k.id !== e && !re.includes(k.id)
        ).length === 0) return;
        me([...re, e]);
      }
    },
    [re, me, p]
  ), vt = B(() => {
    me([]);
  }, [me]), wt = B(() => {
    const e = p.filter((n) => n.id !== "actions");
    e.length > 0 && me(e.slice(1).map((n) => n.id));
  }, [p, me]), Xt = B((e) => {
    xe((n) => {
      const c = new Set(n);
      return c.has(e) ? c.delete(e) : c.add(e), c;
    });
  }, []);
  O(() => {
    S?.serverSide || ft(1);
  }, [M, ie, ke, Oe, Z, S?.serverSide]);
  const Ut = V(() => {
    const e = {};
    return t && p.forEach((n) => {
      if (n.filterOptions) {
        e[n.id] = n.filterOptions;
        return;
      }
      if (n.id !== "actions" && (n.filterable || n.dataType || n.filterType || n.filterValue)) {
        const c = /* @__PURE__ */ new Set();
        t.forEach((k) => {
          c.add(Ne(k, n, L));
        }), e[n.id] = Array.from(c).sort((k, A) => k.localeCompare(A, F));
      }
    }), e;
  }, [t, p, L, F]), Nt = V(() => {
    if (!t) return [];
    if (S?.serverSide) return t;
    const e = M.toLocaleLowerCase(F), n = t.filter((c) => {
      if (M && !p.some((A) => A.id === "actions" || he && A.id !== he ? !1 : Ne(c, A, L).toLocaleLowerCase(F).includes(e)))
        return !1;
      for (const [k, A] of Object.entries(ie)) {
        if (!A || A.length === 0) continue;
        const x = p.find((z) => z.id === k);
        if (!x) continue;
        const h = Ne(c, x, L);
        if (!A.includes(h)) return !1;
      }
      for (const [k, A] of Object.entries(ke)) {
        const x = p.find((J) => J.id === k);
        if (!x) continue;
        const h = Ue(c, x), z = x.filterType || (x.dataType === "boolean" ? "text" : x.dataType) || "text";
        if (!Jr(h, A, z, F))
          return !1;
      }
      return !0;
    });
    if (te) {
      const c = p.find((k) => k.id === te.key || k.header === te.key);
      c && n.sort((k, A) => {
        const x = At(k, c), h = At(A, c);
        return Qr(x, h, te.direction, c.dataType, F);
      });
    }
    return n;
  }, [
    t,
    S?.serverSide,
    M,
    he,
    ie,
    ke,
    te,
    p,
    L,
    F
  ]), je = rn(
    Nt,
    p,
    Z,
    Ve,
    L.emptyValue
  ), ve = !!S?.serverSide, ae = ve ? S.totalItems : je.length, we = ve ? S.pageSize : Oe, le = ve ? S.currentPage : jt, He = Math.max(1, Math.ceil(ae / Math.max(1, we))), Le = (le - 1) * we, We = Math.min(Le + we, ae), K = V(() => !N || ve ? je : je.slice(Le, We), [N, ve, je, Le, We]), it = Y(0), St = Y(-1);
  O(() => {
    if (i != null) {
      const e = K.findIndex(
        (n, c) => n.data && ge(n.data, c, f) === i
      );
      e !== -1 && (St.current = e);
    }
  }, [i, K, f]), O(() => {
    if (i != null && K.length > 0 && s && !K.some(
      (n, c) => n.data && ge(n.data, c, f) === i
    )) {
      let n = St.current;
      if (n >= K.length && (n = K.length - 1), n >= 0) {
        const c = K[n];
        if (c.type !== "group" && c.data)
          s(c.data);
        else {
          const k = K.find((A) => A.type !== "group" && A.data);
          k?.data && s(k.data);
        }
      }
    }
  }, [K, i, s, f]), O(() => {
    if (i != null && et.current) {
      const e = typeof CSS < "u" && CSS.escape ? CSS.escape(String(i)) : String(i), n = et.current.querySelector(`tr[data-row-id="${e}"]`);
      n && n.scrollIntoView({
        block: "nearest",
        behavior: "auto"
      });
    }
  }, [i]), O(() => {
    if (!C) return;
    const e = (n) => {
      const k = !!n.target?.matches('input, textarea, select, [contenteditable="true"]');
      if (!(Pe || tt || typeof document < "u" && document.querySelector('[role="dialog"]'))) {
        if (n.key === "Insert" && G && !k) {
          n.preventDefault(), G();
          return;
        }
        if (!k)
          if (n.ctrlKey && n.key === "Delete" && i !== void 0 && i !== null && P) {
            n.preventDefault();
            const x = t?.find((h, z) => ge(h, z, f) === i);
            x && P(x);
          } else if (n.key === "ArrowDown" && s) {
            n.preventDefault();
            const x = K.filter((z) => z.type !== "group" && z.data);
            if (x.length === 0) return;
            const h = x.findIndex(
              (z, J) => ge(z.data, J, f) === i
            );
            h === -1 ? s(x[0].data) : h < x.length - 1 && s(x[h + 1].data);
          } else if (n.key === "ArrowUp" && s) {
            n.preventDefault();
            const x = K.filter((z) => z.type !== "group" && z.data);
            if (x.length === 0) return;
            const h = x.findIndex(
              (z, J) => ge(z.data, J, f) === i
            );
            h === -1 ? s(x[x.length - 1].data) : h > 0 && s(x[h - 1].data);
          } else if (n.key === "Enter" && i !== void 0 && i !== null && $) {
            n.preventDefault();
            const x = Date.now();
            if (x - it.current < 300) {
              const h = t?.find((z, J) => ge(z, J, f) === i);
              h && $(h), it.current = 0;
            } else
              it.current = x;
          } else i != null && n.key.length === 1 && !n.ctrlKey && !n.altKey && !n.metaKey ? ee((x) => x + n.key) : i != null && n.key === "Backspace" ? ee((x) => x && x.slice(0, -1)) : i != null && n.key === "Escape" && ee("");
      }
    };
    return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
  }, [
    C,
    Pe,
    tt,
    G,
    P,
    $,
    i,
    t,
    K,
    s,
    f
  ]);
  const Kt = (e, n) => {
    const c = { ...ie, [e]: n };
    n.length === 0 && delete c[e], Ze(c), S?.serverSide && S.onFiltersChange && S.onFiltersChange(c);
  }, Yt = (e) => {
    Me((n) => {
      let c;
      return n?.key === e ? c = n.direction === "asc" ? { key: e, direction: "desc" } : null : c = { key: e, direction: "asc" }, S?.serverSide && S.onSortChange && S.onSortChange(c), c;
    });
  }, Zt = (e, n) => {
    Je((c) => ({
      ...c,
      [e]: n
    })), _e(null);
  }, Jt = (e) => {
    Je((n) => {
      const c = { ...n };
      return delete c[e], c;
    }), _e(null);
  }, at = (e) => {
    e >= 1 && e <= He && (ve && S?.onPageChange ? S.onPageChange(e) : ft(e));
  }, Qt = (e) => {
    const { active: n, over: c } = e;
    if (!c) return;
    const k = String(n.id), A = String(c.id);
    if (A === "grouping-zone") {
      if (p.find((h) => h.id === k)?.groupable === !1) return;
      Z.includes(k) || nt([...Z, k]);
      return;
    }
    if (Z.includes(k) && Z.includes(A)) {
      const x = Z.indexOf(k), h = Z.indexOf(A);
      nt(ut(Z, x, h));
      return;
    }
    if (k !== A && !Z.includes(k) && !Z.includes(A)) {
      const x = ye.indexOf(k), h = ye.indexOf(A);
      x !== -1 && h !== -1 && xt(ut(ye, x, h));
    }
  }, ce = Y(null), It = (e) => {
    const n = p.find((A) => A.id === e), c = be[e] || n?.width || 150, k = n?.minWidth ?? 40;
    ce.current = { colId: e, startWidth: c, minWidth: k };
  }, er = (e, n) => {
    if (!ce.current || ce.current.colId !== e) return;
    const { startWidth: c, minWidth: k } = ce.current, A = Math.max(k, c + n);
    Te((x) => ({ ...x, [e]: A }));
  }, tr = (e, n) => {
    if (ce.current && ce.current.colId === e) {
      const { startWidth: c, minWidth: k } = ce.current, A = Math.max(k, c + n), x = { ...be, [e]: A };
      Te(x), bt(x), ce.current = null;
    }
  }, rr = (e) => {
    const n = p.find((h) => h.id === e);
    if (!n || !t?.length) return;
    let c = n.header.length;
    t.slice(0, 20).forEach((h) => {
      const z = Ne(h, n, L);
      c = Math.max(c, z.length);
    });
    const k = n.minWidth ?? 40, A = Math.min(420, Math.max(k, c * 9 + 44)), x = { ...be, [e]: A };
    Te(x), bt(x);
  }, nr = (e, n) => {
    e.preventDefault(), pt({ x: e.clientX, y: e.clientY, columnId: n });
  }, or = (e) => {
    nt(Z.filter((n) => n !== e));
  }, oe = Pe ? p.find((e) => e.id === Pe) : void 0, pe = ne ? p.find((e) => e.id === ne.columnId) : void 0, sr = V(() => ae === 0 ? L.noRecords : !N || we >= ae ? L.showingAll.replace("{total}", String(ae)) : L.showingRange.replace("{total}", String(ae)).replace("{start}", String(Le + 1)).replace("{end}", String(We)), [ae, N, we, Le, We, L]);
  return /* @__PURE__ */ u($t, { sensors: Rt, collisionDetection: Fr, onDragEnd: Qt, children: [
    /* @__PURE__ */ u("div", { className: `space-y-4 ${Ke}`, children: [
      y && /* @__PURE__ */ r(
        Rr,
        {
          groupedColumns: Z,
          allColumns: p,
          onRemoveGroup: or,
          placeholderText: W || L.groupingZoneText
        }
      ),
      oe && /* @__PURE__ */ r(
        Or,
        {
          isOpen: !!oe,
          onClose: () => _e(null),
          onApply: (e) => Zt(oe.id, e),
          onClear: () => Jt(oe.id),
          currentFilter: ke[oe.id] || null,
          columnHeader: oe.header,
          columnType: oe.filterType || (oe.dataType === "boolean" ? "text" : oe.dataType) || "text",
          labels: L
        }
      ),
      (G || b || g || H || U) && /* @__PURE__ */ u("div", { className: "flex flex-col lg:flex-row justify-between items-center gap-4 mb-4", children: [
        /* @__PURE__ */ u("div", { className: "flex items-center gap-3 w-full lg:w-auto flex-wrap", children: [
          G && /* @__PURE__ */ u(
            "button",
            {
              type: "button",
              onClick: G,
              className: "flex items-center gap-2 bg-primary text-white px-4 py-1.5 rounded-md hover:bg-primary/90 transition-all text-sm font-bold shadow-sm active:scale-95",
              children: [
                /* @__PURE__ */ r(Sr, { size: 16 }),
                X || L.newButton
              ]
            }
          ),
          U
        ] }),
        /* @__PURE__ */ u("div", { className: "flex items-center gap-2 w-full lg:w-auto justify-end", children: [
          b && /* @__PURE__ */ u("div", { className: "relative group flex-1 lg:flex-none lg:w-64", children: [
            /* @__PURE__ */ r(
              "input",
              {
                type: "text",
                placeholder: L.searchPlaceholder,
                value: M,
                onChange: (e) => ee(e.target.value),
                className: "w-full pl-9 pr-8 py-1.5 bg-gray-50 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm group-hover:bg-white"
              }
            ),
            /* @__PURE__ */ r(
              Xe,
              {
                className: "absolute left-3 top-2 text-gray-400 group-hover:text-primary transition-colors",
                size: 16
              }
            ),
            a ? /* @__PURE__ */ r("div", { className: "absolute right-2.5 top-2", children: /* @__PURE__ */ r("div", { className: "animate-spin rounded-full h-4 w-4 border-b-2 border-primary" }) }) : M && /* @__PURE__ */ r(
              "button",
              {
                type: "button",
                onClick: () => ee(""),
                className: "absolute right-2.5 top-2 text-gray-400 hover:text-gray-600",
                title: L.clear,
                children: /* @__PURE__ */ r(Fe, { size: 15 })
              }
            )
          ] }),
          H && /* @__PURE__ */ r(
            "button",
            {
              type: "button",
              onClick: () => Ir(Nt, fe, q, L),
              className: "p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200",
              title: L.exportCsv,
              "aria-label": L.exportCsv,
              children: /* @__PURE__ */ r(Cr, { size: 18 })
            }
          ),
          g && /* @__PURE__ */ r(
            Gr,
            {
              columns: p,
              hiddenColumns: re,
              onToggleColumn: st,
              onShowAll: vt,
              onHideAll: wt,
              labels: L
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ u("div", { className: "bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden flex flex-col", children: [
        /* @__PURE__ */ r("div", { ref: et, className: "overflow-x-auto overflow-y-auto", style: { maxHeight: Ye }, children: /* @__PURE__ */ u(
          "table",
          {
            className: "min-w-full divide-y divide-gray-200",
            style: {
              tableLayout: "fixed",
              width: `${Math.max(
                100,
                fe.reduce(
                  (e, n) => e + (be[n.id] || n.width || 150),
                  0
                )
              )}px`
            },
            children: [
              /* @__PURE__ */ r("thead", { className: "bg-[#f8f9fa]", children: /* @__PURE__ */ r(
                Pt,
                {
                  items: fe.map((e) => e.id),
                  strategy: Pr,
                  disabled: !d,
                  children: /* @__PURE__ */ r("tr", { children: fe.map((e) => {
                    const n = e.sortable !== void 0 ? e.sortable : !!e.dataType, c = e.filterable !== void 0 ? e.filterable : !!e.dataType || !!e.filterOptions, k = e.filterType || (e.dataType === "boolean" ? "text" : e.dataType), A = be[e.id] || e.width || 150, x = !d || e.draggable === !1 || e.id === "actions";
                    return /* @__PURE__ */ u(
                      qr,
                      {
                        id: e.id,
                        disabled: x,
                        className: `px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-gray-300 last:border-r-0 select-none bg-gray-50 ${e.hiddenMobile ? "hidden md:table-cell" : ""} ${e.className || ""}`,
                        onHeaderContextMenu: (h) => nr(h, e.id),
                        style: {
                          width: `${A}px`,
                          minWidth: `${A}px`,
                          maxWidth: `${A}px`
                        },
                        children: [
                          /* @__PURE__ */ u("div", { className: "flex items-center justify-between gap-1 group w-full", children: [
                            /* @__PURE__ */ u(
                              "div",
                              {
                                className: `flex items-center gap-1 truncate ${n ? "cursor-pointer hover:text-gray-900" : ""}`,
                                onClick: () => n && Yt(e.id),
                                children: [
                                  /* @__PURE__ */ r("span", { children: e.header }),
                                  n && /* @__PURE__ */ r("span", { className: "text-gray-400", children: te?.key === e.id ? te.direction === "asc" ? /* @__PURE__ */ r(kr, { size: 14, className: "text-primary" }) : /* @__PURE__ */ r(Ar, { size: 14, className: "text-primary" }) : /* @__PURE__ */ r(
                                    Tr,
                                    {
                                      size: 14,
                                      className: "opacity-0 group-hover:opacity-50"
                                    }
                                  ) })
                                ]
                              }
                            ),
                            (c || k) && e.id !== "actions" && /* @__PURE__ */ r(
                              _r,
                              {
                                columnHeader: e.header,
                                uniqueValues: Ut[e.id] || [],
                                selectedValues: ie[e.id] || [],
                                onFilterChange: (h) => Kt(e.id, h),
                                onOpenAdvancedFilter: k ? () => _e(e.id) : void 0,
                                hasAdvancedFilter: !!ke[e.id],
                                labels: L
                              }
                            )
                          ] }),
                          e.resizable !== !1 && w && /* @__PURE__ */ r(
                            Vr,
                            {
                              header: e.header,
                              onResizeStart: () => It(e.id),
                              onResize: (h) => er(e.id, h),
                              onResizeEnd: (h) => tr(e.id, h),
                              onDoubleClick: () => rr(e.id)
                            }
                          )
                        ]
                      },
                      e.id
                    );
                  }) })
                }
              ) }),
              /* @__PURE__ */ r("tbody", { className: "bg-white divide-y divide-gray-200", children: K.length > 0 ? K.map((e, n) => {
                if (e.type === "group") {
                  const h = e, z = h.groupKey ? Ve.has(h.groupKey) : !1;
                  return /* @__PURE__ */ r(
                    "tr",
                    {
                      className: "bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors",
                      onClick: () => h.groupKey && Xt(h.groupKey),
                      children: /* @__PURE__ */ r(
                        "td",
                        {
                          colSpan: fe.length,
                          className: "px-3 py-2 text-sm font-medium text-gray-800 border-none bg-gray-100/50",
                          children: /* @__PURE__ */ u(
                            "div",
                            {
                              className: "flex items-center",
                              style: { marginLeft: `${(h.level || 0) * 20}px` },
                              children: [
                                /* @__PURE__ */ r("span", { className: "mr-2 text-gray-500 w-4 h-4 flex items-center justify-center", children: z ? /* @__PURE__ */ r(Lr, { size: 14 }) : /* @__PURE__ */ r(Lt, { size: 14 }) }),
                                /* @__PURE__ */ u("span", { className: "font-semibold mr-2 text-primary", children: [
                                  h.columnName,
                                  ":"
                                ] }),
                                /* @__PURE__ */ r("span", { className: "font-medium mr-2", children: h.groupValue }),
                                /* @__PURE__ */ r("span", { className: "text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full", children: h.itemCount })
                              ]
                            }
                          )
                        }
                      )
                    },
                    h.groupKey || `group-${n}`
                  );
                }
                const c = e.data;
                if (!c) return null;
                const k = ge(c, n, f), A = e.level || 0, x = i != null && i === k;
                return /* @__PURE__ */ r(
                  "tr",
                  {
                    "data-row-id": k,
                    onClick: () => s?.(c),
                    onDoubleClick: () => m?.(c),
                    className: `hover:bg-blue-50/50 transition-colors ${s || m ? "cursor-pointer" : ""} ${x ? "bg-blue-100 ring-1 ring-inset ring-blue-500/30" : ""}`,
                    children: fe.map((h, z) => {
                      const J = be[h.id] || h.width || 150, ze = z === 0 ? A * 20 : 0, Ct = he === h.id, Ge = !h.disableTruncate && h.id !== "actions";
                      return /* @__PURE__ */ r(
                        "td",
                        {
                          onMouseDown: () => Ce(h.id),
                          className: `px-3 py-1.5 whitespace-nowrap text-sm text-gray-700 border-r border-gray-200 last:border-r-0 ${h.hiddenMobile ? "hidden md:table-cell" : ""} ${h.className || ""} ${Ct && x ? "relative after:absolute after:inset-0 after:border-2 after:border-dotted after:border-slate-400 after:pointer-events-none" : ""}`,
                          style: {
                            width: `${J}px`,
                            minWidth: `${J}px`,
                            maxWidth: `${J}px`,
                            overflow: Ge ? "hidden" : "visible",
                            textOverflow: Ge ? "ellipsis" : "clip",
                            height: "32px"
                          },
                          children: /* @__PURE__ */ r(
                            "div",
                            {
                              style: {
                                marginLeft: `${ze}px`,
                                overflow: Ge ? "hidden" : "visible",
                                textOverflow: Ge ? "ellipsis" : "clip"
                              },
                              children: h.render ? h.render(c) : (() => {
                                const se = Ot(c, h);
                                if (ar.isValidElement(se))
                                  return se;
                                if (h.dataType === "number") {
                                  const Q = Zr(
                                    se,
                                    F
                                  );
                                  if (Q !== null)
                                    return /* @__PURE__ */ r(
                                      "span",
                                      {
                                        title: String(se),
                                        className: "font-mono tabular-nums text-gray-700",
                                        children: Q
                                      }
                                    );
                                }
                                if (h.dataType === "date") {
                                  const Q = Yr(
                                    se,
                                    F
                                  );
                                  if (Q !== null)
                                    return /* @__PURE__ */ r(
                                      "span",
                                      {
                                        title: String(se),
                                        className: "text-gray-700",
                                        children: Q
                                      }
                                    );
                                }
                                if (h.dataType === "boolean") {
                                  const Q = Ne(
                                    c,
                                    h,
                                    L
                                  );
                                  return /* @__PURE__ */ r("span", { title: Q, children: Q });
                                }
                                const Ee = se == null ? "" : String(se);
                                if (M && Ct && Ee.toLocaleLowerCase(F).includes(
                                  M.toLocaleLowerCase(
                                    F
                                  )
                                )) {
                                  const Q = Kr(
                                    M
                                  ), ir = Ee.split(
                                    new RegExp(`(${Q})`, "gi")
                                  );
                                  return /* @__PURE__ */ r("span", { title: Ee, children: ir.map(
                                    (lt, kt) => lt.toLocaleLowerCase(
                                      F
                                    ) === M.toLocaleLowerCase(
                                      F
                                    ) ? /* @__PURE__ */ r(
                                      "span",
                                      {
                                        className: "bg-yellow-300 text-black px-0.5 rounded-sm font-bold",
                                        children: lt
                                      },
                                      kt
                                    ) : /* @__PURE__ */ r("span", { children: lt }, kt)
                                  ) });
                                }
                                return /* @__PURE__ */ r("span", { title: Ee, children: Ee });
                              })()
                            }
                          )
                        },
                        `${k}-${h.id}`
                      );
                    })
                  },
                  k
                );
              }) : /* @__PURE__ */ r("tr", { children: /* @__PURE__ */ r(
                "td",
                {
                  colSpan: fe.length,
                  className: "px-6 py-10 text-center text-gray-500",
                  children: a ? /* @__PURE__ */ u("div", { className: "flex flex-col items-center gap-2", children: [
                    /* @__PURE__ */ r("div", { className: "animate-spin rounded-full h-8 w-8 border-b-2 border-primary" }),
                    /* @__PURE__ */ r("span", { children: L.loading })
                  ] }) : Se || L.noData
                }
              ) }) })
            ]
          }
        ) }),
        N && /* @__PURE__ */ u("div", { className: "px-6 py-4 border-t border-gray-200 bg-gray-50 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-gray-600", children: [
          /* @__PURE__ */ r("div", { children: sr }),
          /* @__PURE__ */ u("div", { className: "flex items-center gap-1", children: [
            /* @__PURE__ */ r(
              "button",
              {
                type: "button",
                onClick: () => at(le - 1),
                disabled: le <= 1,
                className: "px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center",
                children: L.previousPage
              }
            ),
            Array.from({ length: He }, (e, n) => n + 1).slice(Math.max(0, le - 3), Math.min(He, le + 2)).map((e) => /* @__PURE__ */ r(
              "button",
              {
                type: "button",
                onClick: () => at(e),
                className: `px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 ${le === e ? "bg-primary text-white border-primary hover:bg-primary" : ""}`,
                children: e
              },
              e
            )),
            /* @__PURE__ */ r(
              "button",
              {
                type: "button",
                onClick: () => at(le + 1),
                disabled: le >= He || ae === 0,
                className: "px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center",
                children: L.nextPage
              }
            )
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ r(
      jr,
      {
        position: ne,
        columnId: ne?.columnId || null,
        columnLabel: pe?.header || null,
        sortable: pe ? pe.sortable !== !1 : !1,
        isSorted: !!pe && te?.key === pe.id,
        sortDirection: te?.direction || null,
        onSort: (e) => {
          if (pe) {
            const n = { key: pe.id, direction: e };
            Me(n), S?.serverSide && S.onSortChange && S.onSortChange(n);
          }
        },
        onResetSort: () => {
          Me(null), S?.serverSide && S.onSortChange && S.onSortChange(null);
        },
        onHide: () => ne && st(ne.columnId),
        onOpenColumnSelector: () => {
          ne && (Wt({ x: ne.x, y: ne.y }), gt(!0));
        },
        onClose: () => pt(null),
        enableColumnVisibility: g,
        pageSize: we,
        pageSizeOptions: _,
        onPageSizeChange: (e) => {
          S?.serverSide && S.onPageSizeChange && S.onPageSizeChange(e), qe(e);
        },
        onClearFilters: Bt,
        onResetLayout: l ? Gt : void 0,
        labels: L
      }
    ),
    g && /* @__PURE__ */ r(
      Wr,
      {
        isOpen: tt,
        onClose: () => gt(!1),
        columns: p,
        hiddenColumns: re,
        onToggleColumn: st,
        onShowAll: vt,
        onHideAll: wt,
        columnOrder: ye,
        onColumnOrderChange: xt,
        position: Ht,
        locale: F,
        labels: L
      }
    )
  ] });
}
export {
  Or as AdvancedFilterModal,
  Vr as ColumnResizer,
  Wr as ColumnSelectorPanel,
  Gr as ColumnVisibilityMenu,
  de as DEFAULT_LABELS,
  pn as DataTable,
  _r as FilterDropdown,
  Rr as GroupingZone,
  qr as SortableHeaderCell,
  Br as TableActions,
  jr as TableContextMenu,
  Re as checkCondition,
  Qr as compareCellValues,
  Jr as evaluateAdvancedFilter,
  Ir as exportRowsToCsv,
  Ne as formatCellString,
  Yr as formatDateDisplay,
  Zr as formatNumberDisplay,
  Ue as getCellFilterValue,
  At as getCellSortValue,
  Xr as getColumnId,
  ge as getRowId,
  tn as getVisibleRows,
  qt as groupDataByColumns,
  fn as mergeLabels,
  Be as parseDateTimestamp,
  rn as useGroupedRows
};
//# sourceMappingURL=index.js.map
