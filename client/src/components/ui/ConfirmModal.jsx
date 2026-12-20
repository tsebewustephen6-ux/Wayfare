import { Modal } from './Modal'

export default function ConfirmModal({ title, description, confirmLabel = 'Confirm', variant = 'default', onClose, onConfirm, busy }) {
  return <Modal title={title} onClose={onClose}>
    <p className="mb-6 text-sm text-ink-muted">{description}</p>
    <div className="flex justify-end gap-2">
      <button className="pill" onClick={onClose}>Go Back</button>
      <button className={'primary ' + (variant === 'danger' ? 'bg-danger hover:bg-red-800' : '')} disabled={busy} onClick={onConfirm}>{busy ? 'Saving…' : confirmLabel}</button>
    </div>
  </Modal>
}
