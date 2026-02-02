import React from "react";

export default function Table({
  columns,
  rows,
  keyField = "id",
  actions,

  // ✅ Opcional: accordion por fila (solo si lo usas)
  expandedRowIds,
  onToggleRow,
  renderExpandedRow,
}) {
  const isExpandable = typeof renderExpandedRow === "function";

  const isExpanded = (row) => {
    const id = row?.[keyField];
    if (!isExpandable) return false;
    if (!expandedRowIds) return false;

    // soporta Set o Array
    if (expandedRowIds instanceof Set) return expandedRowIds.has(id);
    if (Array.isArray(expandedRowIds)) return expandedRowIds.includes(id);
    return false;
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <table className="min-w-full border-collapse text-sm">
        <thead className="bg-slate-50">
          <tr>
            {isExpandable ? (
              <th className="w-10 px-3 py-3 text-left font-semibold text-slate-700" />
            ) : null}

            {columns.map((c) => (
              <th key={c.key} className="px-4 py-3 text-left font-semibold text-slate-700">
                {c.header}
              </th>
            ))}
            {actions ? (
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Acciones</th>
            ) : null}
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                className="px-4 py-6 text-slate-500"
                colSpan={columns.length + (actions ? 1 : 0) + (isExpandable ? 1 : 0)}
              >
                Sin registros por ahora.
              </td>
            </tr>
          ) : (
            rows.map((r) => {
              const rowId = r?.[keyField];
              const expanded = isExpanded(r);

              return (
                <React.Fragment key={rowId}>
                  <tr className="border-t border-slate-100 hover:bg-slate-50/50">
                    {isExpandable ? (
                      <td className="px-3 py-3 align-top">
                        <button
                          type="button"
                          onClick={() => onToggleRow?.(r)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          aria-expanded={expanded ? "true" : "false"}
                          title={expanded ? "Ocultar detalle" : "Ver detalle"}
                        >
                          <span className="text-xs font-black">{expanded ? "−" : "+"}</span>
                        </button>
                      </td>
                    ) : null}

                    {columns.map((c) => (
                      <td key={c.key} className="px-4 py-3 text-slate-800 align-top">
                        {c.render ? c.render(r) : String(r?.[c.key] ?? "")}
                      </td>
                    ))}

                    {actions ? <td className="px-4 py-3 text-right">{actions(r)}</td> : null}
                  </tr>

                  {isExpandable && expanded ? (
                    <tr className="border-t border-slate-100 bg-slate-50/40">
                      <td
                        className="px-4 py-4"
                        colSpan={columns.length + (actions ? 1 : 0) + 1}
                      >
                        {renderExpandedRow(r)}
                      </td>
                    </tr>
                  ) : null}
                </React.Fragment>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}