import type { Quality } from './rendering/performance'
export type Mode = 'orbit' | 'plan' | 'walk' | 'photo'
export type TimeOfDay = 'day' | 'dusk' | 'night'
export type Options = {
  forest: boolean
  city: boolean
  extra: boolean
  props: boolean
  boundary: boolean
  reflection: boolean
  time: TimeOfDay
  quality: Quality
  pins: boolean
}
export interface Building {
  id?: string
  title: string
  caption: string
  kind: string
  x: number
  z: number
}
export type FrameInfo = {
  bearing: number
  x: number
  z: number
  progress: number
  pins: { id: string; x: number; y: number }[]
  marker?: { x: number; y: number; rotation: number }
}
export type View = {
  place: string
  mode: Mode
  ref: number
  options: Options
  room: string | null
  angles: string[]
  angle: number
  nearby: string | null
  plan: boolean
  spinning: boolean
  playing: boolean
  loading: string | null
  ready: boolean
  failed: string | null
}
export const initialView: View = {
  place: 'heart',
  mode: 'orbit',
  ref: 0,
  room: null,
  angle: 0,
  angles: [],
  nearby: null,
  options: {
    forest: true,
    city: true,
    extra: true,
    props: true,
    boundary: false,
    reflection: true,
    time: 'day',
    quality: 'auto',
    pins: false,
  },
  plan: false,
  spinning: false,
  playing: false,
  loading: '正在打开校园',
  ready: false,
  failed: null,
}
export type Connections = {
  view: (next: View) => void
  pick: (info: Building | null) => void
  motion: (info: FrameInfo) => void
  notify: (message: string) => void
}
export interface Stage {
  choose(id: string, mode?: Mode, instant?: boolean): void
  mode(mode: Mode): void
  photo(index: number): void
  indoors(id: string, angle?: number): Promise<void>
  outside(focus?: boolean): void
  spot(index: number): void
  cutaway(): void
  pause(value: boolean): void
  joystick(x: number, z: number): void
  option<K extends keyof Options>(name: K, value: Options[K]): void
  fly(): void
  spin(): void
  reset(): void
  orient(): void
  zoom(k: number): void
  pan(x: number, z: number): void
  snapshot(): Promise<void>
  dispose(): void
}
