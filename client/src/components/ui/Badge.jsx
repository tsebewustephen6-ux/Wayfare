const tones = {
  pending: 'bg-amber-100 text-warning', confirmed: 'bg-green-100 text-success', paid: 'bg-green-100 text-success',
  cancelled: 'bg-red-100 text-danger', completed: 'bg-surface-subtle text-ink', unpaid: 'bg-surface-subtle text-ink-muted',
  refunded: 'bg-surface-subtle text-ink-muted'
}
export default function Badge({ status, children }) {
  return <span className={'inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize ' + (tones[status] ?? tones.unpaid)}>{children ?? status}</span>
}
