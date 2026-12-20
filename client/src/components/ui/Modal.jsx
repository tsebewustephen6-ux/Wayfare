import { useEffect, useRef } from 'react'

export function Modal({ title, onClose, children, drawer = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const node = ref.current
    node.showModal()
    return () => node.close()
  }, [])
  return <dialog ref={ref} aria-label={title} onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}
    className={drawer ? 'fixed inset-y-0 right-0 left-auto m-0 h-full max-h-full w-[min(92vw,25rem)] border-l border-border bg-white backdrop:bg-ink/45' : 'm-auto w-[min(92vw,28rem)] max-h-[90vh] rounded-2xl border border-border bg-white backdrop:bg-ink/45'}>
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{title}</h2>
        <button type="button" className="pill" aria-label="Close" onClick={onClose}>×</button>
      </div>
      {children}
    </div>
  </dialog>
}
