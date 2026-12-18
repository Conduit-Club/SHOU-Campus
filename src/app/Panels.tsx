import { useEffect, useRef } from 'react'
import type { Campus } from './useCampus'
import { About } from '../features/viewer/About'
import { Guide, Settings } from '../features/viewer/Settings'
import { Album, Evidence } from '../features/explore/Evidence'
import { Explorer, BuildingInfo, PhotoList } from '../features/explore/Explorer'
import '../styles/panels.css'

export default function Panels({ ui }: { ui: Campus }) {
  const ref = useRef<HTMLDialogElement>(null)
  const state = ui.overlay!
  const panel = state.panel
  const photos = panel === 'places' && state.filter === 'photo'
  const style = photos ? 'places' : panel === 'modes' ? 'mode-panel' : panel
  useEffect(() => {
    const el = ref.current!
    if (!el.open) el.showModal()
    if (!matchMedia('(pointer:coarse)').matches) el.querySelector('input')?.focus()
    return () => el.close()
  }, [panel, photos])
  return (
    <dialog
      className={'sheet ' + style}
      ref={ref}
      aria-label="校园导览与设置"
      onCancel={(e) => {
        e.preventDefault()
        ui.dismiss()
      }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return
        const rect = e.currentTarget.getBoundingClientRect()
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
          ui.dismiss()
      }}
    >
      {photos ? (
        <PhotoList ui={ui} />
      ) : panel === 'rooms' || panel === 'places' || panel === 'map' ? (
        <Explorer key={panel + (state.filter || '')} ui={ui} />
      ) : panel === 'about' ? (
        <About ui={ui} />
      ) : panel === 'building' ? (
        <BuildingInfo ui={ui} />
      ) : panel === 'help' ? (
        <Guide ui={ui} />
      ) : panel === 'album' ? (
        <Album ui={ui} />
      ) : panel === 'evidence' ? (
        <Evidence ui={ui} />
      ) : (
        <Settings ui={ui} />
      )}
    </dialog>
  )
}
