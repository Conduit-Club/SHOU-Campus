import { useEffect } from 'react'
import type { Campus } from './useCampus'

export function useKeys(ui: Campus) {
  useEffect(() => {
    const onPress = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || e.repeat || ui.overlay)
        return
      if ((e.target as HTMLElement)?.closest('input:not([type=range]),textarea,[contenteditable]')) return
      const { view: v, active: s, room: r } = ui
      if (!s || !v.ready || v.loading) return
      if (e.target instanceof HTMLInputElement && e.target.type === 'range' && e.key.startsWith('Arrow')) return
      if ((e.code === 'Space' || e.code === 'Enter') && (e.target as HTMLElement)?.closest('button,a')) return
      const actions: Record<string, () => void> = {
        Escape: ui.goBack,
        KeyI: () => ui.open('rooms'),
        Slash: () => ui.open(r ? 'rooms' : 'places'),
        KeyM: () => (r ? s.cutaway() : ui.open('map')),
        KeyH: () => ui.setClean(!ui.clean),
        KeyF: () => void ui.toggleFull(),
        KeyP: () => void s.snapshot(),
        KeyR: s.reset,
        Equal: () => s.zoom(0.8),
        Minus: () => s.zoom(1.25),
        BracketLeft: () => ui.step(-1),
        BracketRight: () => ui.step(1),
        F1: () => ui.open('help'),
      }
      if (r)
        v.angles.forEach((_, i) => {
          actions['Digit' + (i + 1)] = () => s.spot(i)
        })
      else
        Object.assign(actions, {
          Digit1: () => s.mode('orbit'),
          Digit2: () => s.mode('plan'),
          Digit3: () => s.mode('walk'),
          Digit4: () => s.mode('photo'),
          KeyL: () => s.option('pins', !v.options.pins),
          Space: s.spin,
          KeyE: () => {
            if (v.nearby) ui.enter(v.nearby)
          },
        })
      const fn = actions[e.code]
      if (fn) {
        e.preventDefault()
        fn()
      }
    }
    window.addEventListener('keydown', onPress)
    return () => window.removeEventListener('keydown', onPress)
  }, [ui])
}
