import { useState } from 'react'
import { cn } from '../lib/utils'

/**
 * A decorative photograph that fills its box. If the file cannot load, the box keeps a soft
 * grey tone, so the layout never breaks and no "broken image" mark appears.
 */
export function Photo({ src, className, imgClassName, eager = false }: { src?: string; className?: string; imgClassName?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false)
  const ok = Boolean(src) && !failed
  return (
    <div className={cn('relative overflow-hidden bg-[linear-gradient(135deg,#e9ecf0,#d5dbe3)]', className)} data-photo={ok ? 'photo' : 'empty'}>
      {ok && <img src={src} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} className={cn('absolute inset-0 h-full w-full object-cover', imgClassName)} />}
    </div>
  )
}
