/** A name / type / required / notes table, shared by both public API docs pages for request bodies and headers. */
export type DocParam = { name: string; type: string; required: boolean; notes: string };

export function ParamsTable({ title, rows }: { title: string; rows: readonly DocParam[] }) {
  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Field</th>
              <th className="px-4 py-2.5 font-semibold">Type</th>
              <th className="px-4 py-2.5 font-semibold">Required</th>
              <th className="px-4 py-2.5 font-semibold">Notes</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name} className="border-t border-slate-200">
                <td className="px-4 py-2.5 font-mono text-[13px] text-violet-700">{row.name}</td>
                <td className="px-4 py-2.5 text-slate-600">{row.type}</td>
                <td className="px-4 py-2.5 text-slate-600">{row.required ? "Yes" : "No"}</td>
                <td className="px-4 py-2.5 text-slate-600">{row.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export type DocStatus = { status: string; meaning: string };

export function StatusTable({ title, rows }: { title: string; rows: readonly DocStatus[] }) {
  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Status</th>
              <th className="px-4 py-2.5 font-semibold">Meaning</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.status} className="border-t border-slate-200">
                <td className="px-4 py-2.5 font-mono text-[13px] text-slate-800">{row.status}</td>
                <td className="px-4 py-2.5 text-slate-600">{row.meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
