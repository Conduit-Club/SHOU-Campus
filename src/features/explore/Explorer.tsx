import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  Camera,
  Check,
  ChevronRight,
  DoorOpen,
  Footprints,
  Landmark,
  MapPin,
  Search,
  Trees,
  X,
  ZoomIn,
} from 'lucide-react'
import type { Campus } from '../../app/useCampus'
import { Close, IconButton } from '../../components/Controls'
import {
  byId,
  category,
  displayTitle,
  highlights,
  matchesPlace,
  matchesRoom,
  photoImage,
  photos,
  places,
  roomById,
  roomImage,
  rooms,
  roomsAt,
  stopImage,
  type Place,
  type Room,
} from '../../content/catalog'
import { CampusMap } from './Map'

function RoomCard({ ui, room }: { ui: Campus; room: Room }) {
  return (
    <article className="room-card">
      <button
        className="room-thumb"
        data-room={room.id}
        onClick={() => ui.visit(room.id)}
        title={room.building + ' · ' + room.title}
      >
        <div>
          <img src={roomImage(room.id)} loading="lazy" alt="" />
          <span>{room.year}</span>
        </div>
        <small>{room.building}</small>
        <strong>{room.title}</strong>
      </button>
      <IconButton
        icon={ZoomIn}
        size={15}
        label={'大图 ' + room.title}
        className="expand-room"
        onClick={() => ui.open('album', room.id)}
      />
    </article>
  )
}
function PlaceItem({ ui, p }: { ui: Campus; p: Place }) {
  const tag = category(p),
    Icon =
      tag === '景观'
        ? Trees
        : tag === '教学'
          ? BookOpen
          : tag === '场馆'
            ? Landmark
            : tag === '生活'
              ? Building2
              : MapPin
  const n = roomsAt(p.id).length
  return (
    <div className="place-item">
      <button data-place={p.id} onClick={() => ui.select(p.id)}>
        <i>
          <Icon size={18} />
        </i>
        <span>
          {displayTitle(p)}
          <small>
            {tag}
            {p.short !== p.title && p.id !== 'entrance' ? ' · ' + p.short : ''}
          </small>
        </span>
        {n === 0 && <ChevronRight size={16} />}
      </button>
      {!!n && (
        <button className="place-inside" onClick={() => ui.enter(p.id)} title={'进入' + p.title + '室内'}>
          <DoorOpen size={14} />
          {n} 处
        </button>
      )}
    </div>
  )
}
export function PhotoList({ ui }: { ui: Campus }) {
  return (
    <>
      <div className="sheet-heading">
        <h2>实景对照</h2>
        <Close onClick={ui.dismiss} />
      </div>
      <div className="scroll-body">
        <p className="compact-note">选择航拍机位，拖动分界线查看历史影像和三维模型。</p>
        <div className="place-grid">
          {photos.map((p, i) => (
            <button
              className="place-tile"
              key={p.id}
              aria-pressed={i === ui.view.ref}
              onClick={() => ui.run((s) => s.photo(i))}
            >
              <img src={photoImage(p.id)} alt="" loading="lazy" />
              <span>{p.title}</span>
              <small>{p.year}</small>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
export function Explorer({ ui }: { ui: Campus }) {
  const section = ui.overlay!.panel
  const indoor = section === 'rooms',
    map = section === 'map'
  const [value, setValue] = useState('')
  const [group, filter] = useState(indoor ? '全部' : '精选')
  const [site, setSite] = useState(indoor ? (ui.overlay?.filter ?? '') : '')
  const [withInterior, setOnly] = useState(false)
  const search = useRef<HTMLInputElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const current = roomById.get(ui.view.room ?? '')
  const query = value.trim()
  const groups = indoor
    ? ['全部', '图文', '场馆', '教学', '生活', '社区', '会议', '周边', '独立样本']
    : ['精选', '全部', '教学', '生活', '场馆', '景观', '周边']
  const selected = group === '精选' && !query && !withInterior
  const found = indoor
    ? rooms.filter(
        (r) =>
          (!site || r.place === site) &&
          (group === '全部' || r.group === group || (group === '独立样本' && !r.place)) &&
          matchesRoom(r, query)
      )
    : []
  const stops = selected
    ? highlights
    : places.filter(
        (p) =>
          (group === '精选' || group === '全部' || category(p) === group) &&
          matchesPlace(p, query) &&
          (!withInterior || roomsAt(p.id).length > 0)
      )
  const otherRoomMatches = !indoor && query ? rooms.filter((r) => matchesRoom(r, query)) : []
  const changeGroup = (g: string) => {
    filter(g)
    setSite('')
  }
  useEffect(() => {
    if (!matchMedia('(pointer:coarse)').matches && section !== 'map') search.current?.focus()
  }, [section])
  useEffect(() => {
    body.current?.scrollTo(0, 0)
  }, [value, group, site, withInterior])
  function first() {
    if (indoor && found[0]) ui.visit(found[0].id)
    else if (!indoor && stops[0]) ui.select(stops[0].id)
    else if (!indoor && otherRoomMatches[0]) ui.visit(otherRoomMatches[0].id)
  }
  return (
    <>
      <div className="sheet-heading">
        <h2>探索校园</h2>
        <Close onClick={ui.dismiss} />
      </div>
      <nav className="tabs" aria-label="浏览内容">
        <button aria-pressed={section === 'places'} onClick={() => ui.open('places')}>
          <MapPin size={16} />
          地点 <small>{places.length}</small>
        </button>
        <button aria-pressed={indoor} onClick={() => ui.open('rooms')}>
          <DoorOpen size={17} />
          室内 <small>{rooms.length}</small>
        </button>
        <button aria-pressed={map} onClick={() => ui.open('map')}>
          <MapPinIcon />
          地图
        </button>
      </nav>
      {map ? (
        <CampusMap ui={ui} />
      ) : (
        <>
          <div className="explore-tools">
            <div className="search-field">
              <Search size={18} />
              <input
                type="text"
                ref={search}
                autoComplete="off"
                aria-label="搜索"
                value={value}
                placeholder={indoor ? '搜索楼名、房号或空间' : '搜索地点、学院或房间'}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing) first()
                }}
              />
              {value && (
                <IconButton
                  icon={X}
                  size={15}
                  label="清空搜索"
                  onClick={() => {
                    setValue('')
                    search.current?.focus()
                  }}
                />
              )}
            </div>
            <div className="filter-scroll">
              {site && (
                <button className="group" aria-pressed="true" onClick={() => setSite('')}>
                  {byId[site]?.title}
                  <X size={15} />
                </button>
              )}
              {groups.map((g) => (
                <button
                  key={g}
                  className="group"
                  aria-pressed={!site && g === (group === '精选' && !selected ? '全部' : group)}
                  onClick={() => {
                    if (g === '精选') {
                      setValue('')
                      setOnly(false)
                    }
                    changeGroup(g)
                  }}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="result-count">
              <span>
                {indoor
                  ? found.length + ' 处内景'
                  : selected
                    ? '推荐路线 · ' + stops.length + ' 站'
                    : stops.length + ' 个地点'}
              </span>
              {!indoor ? (
                <button className="only-inside" aria-pressed={withInterior} onClick={() => setOnly(!withInterior)}>
                  <i>{withInterior && <Check size={12} />}</i>只看有内景的地点
                </button>
              ) : (
                <button onClick={() => ui.open('album', found[0]?.id || current?.id || 'theatre')}>
                  <Camera size={15} />
                  浏览图册
                </button>
              )}
            </div>
          </div>
          <div className="scroll-body results" ref={body}>
            {indoor ? (
              <div className="room-grid">
                {found.map((r) => (
                  <RoomCard ui={ui} key={r.id} room={r} />
                ))}
              </div>
            ) : selected ? (
              <div className="place-grid">
                {stops.map((p, i) => (
                  <button
                    className="place-tile"
                    key={p.id}
                    data-place={p.id}
                    aria-pressed={ui.view.place === p.id}
                    onClick={() => ui.select(p.id)}
                  >
                    <img src={stopImage(p.id)} alt="" loading="lazy" />
                    <span>{p.short}</span>
                    <small>{String(i + 1).padStart(2, '0')}</small>
                  </button>
                ))}
              </div>
            ) : (
              stops.map((p) => <PlaceItem ui={ui} p={p} key={p.id} />)
            )}
            {otherRoomMatches.length > 0 && (
              <>
                <h3 className="result-subtitle">相关室内空间</h3>
                <div className="room-grid">
                  {otherRoomMatches.map((r) => (
                    <RoomCard key={r.id} ui={ui} room={r} />
                  ))}
                </div>
              </>
            )}
            {(indoor ? !found.length : !stops.length && !otherRoomMatches.length) && (
              <div className="empty-results">
                <Search size={26} />
                <h3>没有找到对应{indoor ? '内景' : '地点'}</h3>
                <p>{indoor ? '目录只收录有图像依据的空间。' : '试试“明湖”“三教”或“游泳馆”。'}</p>
                <button
                  onClick={() => {
                    setValue('')
                    changeGroup('全部')
                    setOnly(false)
                  }}
                >
                  清除所有筛选
                </button>
              </div>
            )}
          </div>
          {indoor && <p className="panel-footnote">依照片局部复原，独立样本未定位到室外楼体。</p>}
        </>
      )}
    </>
  )
}
function MapPinIcon() {
  return (
    <svg width="17" height="17" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeLinejoin="round">
      <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15" />
    </svg>
  )
}
export function BuildingInfo({ ui }: { ui: Campus }) {
  const b = ui.picked
  if (!b) return null
  const inside = roomsAt(b.id ?? '')
  return (
    <>
      <div className="sheet-heading">
        <span className="heading-icon">
          <Building2 size={20} />
        </span>
        <h2>建筑信息</h2>
        <Close onClick={ui.dismiss} />
      </div>
      <div className="scroll-body info-body">
        <div className="overline">{b.kind}</div>
        <h3>{b.title}</h3>
        <p>{b.caption}</p>
        {inside.length > 0 && (
          <button className="building-entry" onClick={() => ui.enter(b.id!)}>
            <img src={roomImage(inside[0].id)} alt="" />
            <span>
              进入室内<small>{inside.length} 处内景</small>
            </span>
            <ChevronRight size={18} />
          </button>
        )}
        <div className="button-row">
          {b.id && byId[b.id] ? (
            <>
              <button className="secondary" onClick={() => ui.select(b.id!, 'orbit')}>
                <ArrowUpRight size={16} />
                前往鸟瞰
              </button>
              <button className="primary" onClick={() => ui.select(b.id!, 'walk')}>
                <Footprints size={17} />
                地面漫游
              </button>
            </>
          ) : (
            <button className="primary" onClick={() => ui.run((s) => s.pan(b.x, b.z))}>
              <MapPin size={17} />
              移到此处
            </button>
          )}
        </div>
      </div>
    </>
  )
}
