import { useState } from 'react'
import { backend } from '@/lib/ipc'

type Status = 'idle' | 'reading' | 'done' | 'empty' | 'error'

const LABEL: Record<Status, string> = {
  idle: 'Copiar texto',
  reading: 'Lendo…',
  done: 'Texto copiado',
  empty: 'Copiar texto',
  error: 'Tentar de novo',
}

/** "Copiar texto" on the print card: OCR in the backend, result as a short status. */
export function useCopyText(id: string | null) {
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState<string | null>(null)

  const run = () => {
    if (!id) return
    setStatus('reading')
    setMessage(null)
    backend.shelfCopyText(id).then(
      (text) => {
        setStatus(text ? 'done' : 'empty')
        setMessage(text ? countLabel(text) : 'Nenhum texto encontrado no print')
      },
      (err: unknown) => {
        setStatus('error')
        setMessage(typeof err === 'string' ? err : 'Não deu para ler o texto')
      },
    )
  }

  return { status, label: LABEL[status], message, run }
}

/** "12 palavras copiadas · pronto para colar" */
export function countLabel(text: string): string {
  const words = text.split(/\s+/).filter(Boolean).length
  return `${words} ${words === 1 ? 'palavra copiada' : 'palavras copiadas'} · pronto para colar`
}
