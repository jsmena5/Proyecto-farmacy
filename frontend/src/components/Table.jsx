export default function Table({ columns, rows, keyField = 'id', actions }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <table className="min-w-full border-collapse text-sm">
        <thead className="bg-slate-50">
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="px-4 py-3 text-left font-semibold text-slate-700">
                {c.header}
              </th>
            ))}
            {actions ? <th className="px-4 py-3 text-right font-semibold text-slate-700">Acciones</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className="px-4 py-6 text-slate-500" colSpan={columns.length + (actions ? 1 : 0)}>
                Sin registros por ahora.
              </td>
            </tr>
          ) : (
            rows.map((r) => (
              <tr key={r[keyField]} className="border-t border-slate-100 hover:bg-slate-50/50">
                {columns.map((c) => (
                  <td key={c.key} className="px-4 py-3 text-slate-800">
                    {c.render ? c.render(r) : String(r[c.key] ?? '')}
                  </td>
                ))}
                {actions ? <td className="px-4 py-3 text-right">{actions(r)}</td> : null}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
