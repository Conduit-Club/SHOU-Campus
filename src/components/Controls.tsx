import { useRef, type PointerEvent, type ButtonHTMLAttributes } from 'react'
import { X, type LucideIcon } from 'lucide-react'
import type { Campus } from '../app/useCampus'

export function IconButton({
  icon: Icon,
  label,
  className = '',
  size = 19,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string; size?: number }) {
  return (
    <button className={'icon-button ' + className} title={label} aria-label={label} {...props}>
      <Icon aria-hidden size={size} />
    </button>
  )
}
export function Close({ onClick }: { onClick: () => void }) {
  return <IconButton icon={X} label="关闭" className="close" onClick={onClick} />
}
export function Joystick({ ui }: { ui: Campus }) {
  const pointer = useRef(-1)
  function move(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerId !== pointer.current) return
    const b = e.currentTarget.getBoundingClientRect()
    const dx = e.clientX - b.x - b.width / 2,
      dz = e.clientY - b.y - b.height / 2
    const scale = Math.max(31, Math.hypot(dx, dz))
    e.currentTarget.style.setProperty('--x', (dx / scale) * 29 + 'px')
    e.currentTarget.style.setProperty('--z', (dz / scale) * 29 + 'px')
    ui.active?.joystick(dx / scale, -dz / scale)
  }
  function reset(e: PointerEvent<HTMLDivElement>) {
    if (pointer.current !== e.pointerId) return
    pointer.current = -1
    e.currentTarget.style.removeProperty('--x')
    e.currentTarget.style.removeProperty('--z')
    ui.active?.joystick(0, 0)
  }
  return (
    <div
      className="stick"
      data-testid="stick"
      role="group"
      aria-label="行走摇杆"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        pointer.current = e.pointerId
        move(e)
      }}
      onPointerMove={move}
      onLostPointerCapture={reset}
      onPointerCancel={reset}
      onPointerUp={reset}
    >
      <div />
    </div>
  )
}
