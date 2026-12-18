import {
  AlignJustify,
  ArrowLeft,
  ArrowUpRight,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Compass,
  DoorOpen,
  Ellipsis,
  Eye,
  Footprints,
  Image as ImageIcon,
  Info,
  Box,
  Layers3,
  Map as MapIcon,
  MapPin,
  Minus,
  MoonStar,
  Pause,
  Plus,
  RotateCcw,
  ScanLine,
  Search,
  Send,
  SquareStack,
  Sun,
  Sunset,
  View,
} from 'lucide-react'
import type { Campus } from '../../app/useCampus'
import { byId, displayTitle, highlights, photos, roomsAt, type Room } from '../../content/catalog'
import { IconButton, Joystick } from '../../components/Controls'
import type { Mode } from '../../engine/contracts'

const modes = [
  { key: 'orbit', text: '鸟瞰', icon: Box },
  { key: 'plan', text: '俯视', icon: MapIcon },
  { key: 'walk', text: '漫游', icon: Footprints },
  { key: 'photo', text: '实景对照', icon: ScanLine },
] as const
export const times = {
  day: { text: '日间', icon: Sun },
  dusk: { text: '黄昏', icon: Sunset },
  night: { text: '夜间', icon: MoonStar },
}
export function Modes({ ui }: { ui: Campus }) {
  const choose = (mode: Mode) => ui.run((s) => s.mode(mode))
  return (
    <nav className="modes" aria-label="视图">
      {modes.map(({ key, text, icon: Icon }) => (
        <button key={key} onClick={() => choose(key)} aria-pressed={ui.view.mode === key} data-mode={key}>
          <Icon size={17} />
          {text}
        </button>
      ))}
    </nav>
  )
}
function Header({ ui }: { ui: Campus }) {
  const v = ui.view
  const current = modes.find((m) => m.key === v.mode)!
  const light = times[v.options.time]
  return (
    <header className="head">
      <button className="brand" aria-label="返回图文信息中心" onClick={() => ui.select('heart', 'orbit')}>
        <img src="./mark.svg" width="47" height="47" alt="" />
        <span>
          <strong>上海海洋大学</strong>
          <small>
            临港校区
            <i />
            三维漫游
          </small>
        </span>
      </button>
      <div className="desktop-modes glass">
        <Modes ui={ui} />
      </div>
      <div className="header-tools glass">
        <button className="mobile-mode" onClick={() => ui.open('modes')}>
          <current.icon size={17} />
          {current.text}
          <ChevronDown size={14} />
        </button>
        {v.mode !== 'photo' && (
          <button className="sun-button" title="光照时段" onClick={() => ui.open('time')}>
            <light.icon color={v.options.time === 'night' ? '#466793' : '#bf7316'} size={19} />
            {light.text}
            <ChevronDown size={14} />
          </button>
        )}
        <i className="rule" />
        <IconButton icon={Info} className="about-button" label="关于项目" onClick={() => ui.open('about')} />
        <IconButton
          icon={Ellipsis}
          label="更多操作"
          data-testid="menu"
          size={23}
          onClick={() => ui.open('settings')}
        />
      </div>
    </header>
  )
}

function Arrows({ ui, subject }: { ui: Campus; subject: string }) {
  return (
    <div className="arrows">
      <IconButton icon={ChevronLeft} label={'上一' + subject} onClick={() => ui.step(-1)} />
      <IconButton icon={ChevronRight} label={'下一' + subject} onClick={() => ui.step(1)} />
    </div>
  )
}

function InfoBlock({ ui }: { ui: Campus }) {
  const v = ui.view,
    p = byId[v.place]!
  const index = highlights.findIndex((item) => item.id === v.place)
  const rooms = roomsAt(v.place)
  const title = displayTitle(p)
  const area = p.short !== title ? p.short : p.external ? '临港大学城' : '临港校区'
  if (v.playing)
    return (
      <div className="station fly-caption">
        <div className="kicker">
          <Send size={15} />
          飞行导览
        </div>
        <h2>临港巡游</h2>
        <div className="timeline">
          <i />
        </div>
      </div>
    )
  if (v.mode === 'walk' && v.nearby) {
    const nearby = roomsAt(v.nearby)[0]
    if (nearby)
      return (
        <button className="primary enter-prompt" onClick={() => ui.enter(nearby.place!)}>
          <DoorOpen size={18} />
          进入{nearby.building}
          <kbd>E</kbd>
        </button>
      )
  }
  return (
    <section className="station" aria-label="当前地点">
      <div className="eyebrow">
        <span className="kicker">
          <MapPin size={15} />
          {area}
        </span>
        {index >= 0 && (
          <span className="position">
            <b>{String(index + 1).padStart(2, '0')}</b>
            <span>/</span>
            {highlights.length}
          </span>
        )}
      </div>
      <div className="station-body">
        <h2 title={title}>{title}</h2>
        <Arrows ui={ui} subject="站" />
      </div>
      {!!rooms.length && (
        <button className="enter-link" onClick={() => ui.enter(v.place)}>
          <DoorOpen size={15} />
          进入室内<span>{rooms.length} 处</span>
          <ArrowUpRight size={16} />
        </button>
      )}
    </section>
  )
}
function Rail({ ui }: { ui: Campus }) {
  const mode = ui.view.mode
  if (mode === 'photo' || ui.view.playing) return null
  return (
    <aside className="rail">
      {mode === 'orbit' && (
        <button className="north glass" aria-label="指向正北" title="指向正北" onClick={ui.active?.orient}>
          <svg width="42" height="42" viewBox="0 0 44 44">
            <text x="22" y="11" textAnchor="middle" fill="#163738" fontSize="9" fontWeight="700">
              N
            </text>
            <g style={{ transform: 'rotate(var(--bearing,0rad))', transformOrigin: '22px 25px' }}>
              <path d="M22 14.3 27.8 26.7 22 24.6 16.2 26.7Z" fill="#e57451" />
              <path d="M22 36.6 27.8 26.7 22 24.6 16.2 26.7Z" fill="#285453" />
            </g>
          </svg>
        </button>
      )}
      <div className="zoom glass">
        {mode !== 'walk' && (
          <>
            <IconButton icon={Plus} label="放大" onClick={() => ui.active?.zoom(0.78)} />
            <IconButton icon={Minus} label="缩小" onClick={() => ui.active?.zoom(1.28)} />
            <i className="line" />
          </>
        )}
        <IconButton icon={RotateCcw} size={17} label="复位" onClick={ui.active?.reset} />
      </div>
      <IconButton
        icon={Layers3}
        className="glass rail-layer"
        label="场景图层"
        onClick={() => ui.open('settings', 'layers')}
      />
    </aside>
  )
}

function Dock({ ui }: { ui: Campus }) {
  const v = ui.view
  return (
    <div className="outside-footer">
      <InfoBlock ui={ui} />
      <div className="dock glass">
        <button
          className="search-dock"
          aria-label="查找地点"
          onClick={() => ui.open('places')}
          title="搜索地点 (/)"
        >
          <Search size={18} />
          <span>查找地点</span>
          <kbd>/</kbd>
        </button>
        <i className="rule" />
        <button onClick={() => ui.open('rooms')}>
          <DoorOpen size={19} />
          <span>室内导览</span>
        </button>
        <button onClick={() => ui.active?.fly()} className={v.playing ? 'playing' : ''}>
          {v.playing ? <Pause size={17} /> : <Send size={17} />}
          <span>{v.playing ? '结束导览' : '飞行导览'}</span>
        </button>
        <button className="mobile-map" onClick={() => ui.open('map')}>
          <MapIcon size={18} />
          <span>地图</span>
        </button>
      </div>
      <button
        className="open-map glass"
        onClick={() => ui.open('map')}
        title="打开校园地图 (M)"
        aria-label="校园地图"
      >
        <div className="map-crop">
          <span>
            <MapPin size={18} fill="currentColor" />
          </span>
        </div>
        <span>校园地图</span>
        <ArrowUpRight size={15} />
      </button>
    </div>
  )
}

function PhotoBar({ ui }: { ui: Campus }) {
  const p = photos[ui.view.ref]
  return (
    <div className="photo-bar">
      <section>
        <span>
          {p.year} 年航拍　·　{p.seconds.toFixed(1)} s
        </span>
        <h2>{p.title}</h2>
      </section>
      <div className="photo-controls glass">
        <IconButton icon={ChevronLeft} label="上一组" onClick={() => ui.step(-1)} />
        <button className="photo-index" onClick={() => ui.open('places', 'photo')}>
          <SquareStack size={17} />
          {ui.view.ref + 1} / {photos.length}
        </button>
        <IconButton icon={ChevronRight} label="下一组" onClick={() => ui.step(1)} />
      </div>
      <button className="photo-fit" onClick={() => ui.setWide(!ui.wide)}>
        <View size={17} />
        {ui.wide ? '放大对照' : '完整画面'}
      </button>
      <button className="photo-help" onClick={() => ui.open('help')}>
        <CircleHelp size={16} />
        机位近似，拖动分界线比较
      </button>
    </div>
  )
}

function Inside({ ui, room }: { ui: Campus; room: Room }) {
  const { view: v, active: s } = ui
  const related = roomsAt(room.place)
  return (
    <>
      <header className="head indoor-head">
        <section className="room-identity">
          <IconButton icon={ArrowLeft} className="glass" size={21} label="返回校园" onClick={() => s?.outside()} />
          <div>
            <small>{room.building}</small>
            <h1>{room.title}</h1>
          </div>
        </section>
        <div className="header-tools glass">
          <button className="trace-button" onClick={() => ui.open('evidence')}>
            <Info size={18} />
            照片依据
          </button>
          <IconButton
            icon={ImageIcon}
            label="查看渲染图"
            className="room-gallery"
            onClick={() => ui.open('album', room.id)}
          />
          <IconButton icon={Camera} label="室内截图" className="fullscreen" onClick={s?.snapshot} />
          <IconButton
            icon={Ellipsis}
            label="更多操作"
            data-testid="menu"
            size={23}
            onClick={() => ui.open('settings')}
          />
        </div>
      </header>
      <aside className="room-float">
        <button className="glass cut-button" aria-pressed={v.plan} onClick={s?.cutaway}>
          <MapIcon size={18} />
          {v.plan ? '回到室内' : '俯看'}
        </button>
        {related.length > 1 && (
          <button className="glass" onClick={() => ui.open('rooms', room.place!)}>
            <Layers3 size={16} />
            同楼 {related.length}
          </button>
        )}
      </aside>
      {v.plan && (
        <>
          <i className="marker">
            <Compass size={18} />
          </i>
          <span className="land-hint">轻点空地或过道落脚</span>
        </>
      )}
      <div className="indoor-bottom">
        <div className="indoor-dock glass">
          <button className="catalog" title="室内目录" aria-label="室内目录" onClick={() => ui.open('rooms')}>
            <AlignJustify size={17} />
            <span>室内目录</span>
          </button>
          <i className="rule" />
          <div className="angles">
            {v.angles.map((a, i) => (
              <button key={room.id + '-' + i} onClick={() => s?.spot(i)} aria-pressed={v.angle === i && !v.plan}>
                {a}
              </button>
            ))}
          </div>
          <i className="rule" />
          <IconButton icon={RotateCcw} label="复位" size={17} onClick={s?.reset} />
        </div>
        <Arrows ui={ui} subject="处" />
      </div>
    </>
  )
}
export function Toolbar({ ui }: { ui: Campus }) {
  const { view: v, room } = ui
  if (ui.clean)
    return <IconButton icon={Eye} className="restore" label="显示界面" onClick={() => ui.setClean(false)} />
  return (
    <>
      {room ? (
        <Inside ui={ui} room={room} />
      ) : (
        <>
          <Header ui={ui} />
          <Rail ui={ui} />
          {v.mode === 'photo' ? <PhotoBar ui={ui} /> : <Dock ui={ui} />}
        </>
      )}
      {(room || v.mode === 'walk') && !v.plan && <Joystick ui={ui} />}
      {!room && v.mode !== 'photo' && (
        <a className="attribution" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          © OpenStreetMap
        </a>
      )}
    </>
  )
}
