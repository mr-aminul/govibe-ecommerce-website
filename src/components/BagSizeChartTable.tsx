import { SIZE_CHART_ROWS } from '@/lib/catalog/size-chart'

/** Built-in bag size table — shown when no size chart image is uploaded. */
export function BagSizeChartTable() {
  return (
    <table className="w-full min-w-[420px] text-left text-[14px]">
      <thead className="border-b border-cloud bg-mist/50 text-[12px] uppercase tracking-wider text-mute">
        <tr>
          <th className="px-5 py-3.5 font-semibold">Size</th>
          <th className="px-5 py-3.5 font-semibold">Best for</th>
          <th className="px-5 py-3.5 font-semibold">W (cm)</th>
          <th className="px-5 py-3.5 font-semibold">H (cm)</th>
        </tr>
      </thead>
      <tbody>
        {SIZE_CHART_ROWS.map((row) => (
          <tr key={row.size} className="border-b border-cloud last:border-0">
            <td className="px-5 py-3.5 font-medium">{row.size}</td>
            <td className="px-5 py-3.5 text-mute">{row.fit}</td>
            <td className="px-5 py-3.5 text-mute">{row.widthCm}</td>
            <td className="px-5 py-3.5 text-mute">{row.heightCm}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
