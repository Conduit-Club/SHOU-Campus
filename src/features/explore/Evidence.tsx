import { useEffect, useRef } from 'react'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Download,
  MapPin,
  Maximize2,
  Image as ImageIcon,
} from 'lucide-react'
import { Close, IconButton } from '../../components/Controls'
import { imageAt, roomById, roomImage, rooms, sources, type Room } from '../../content/catalog'
import type { Campus } from '../../app/useCampus'
function References({ room }: { room: Room }) {
  return (
    <div className="references">
      {room.photos.map((q) => {
        const ref = sources[q.ref]
        return (
          <section key={q.ref}>
            <a href={ref.url} target="_blank" rel="noreferrer">
              {ref.title}
              <ArrowUpRight size={15} />
            </a>
            <div>
              {q.figures.map((n, i) => (
                <a key={n} href={imageAt(ref, n)} target="_blank" rel="noreferrer">
                  <ImageIcon size={13} />
                  {ref.articleFigures?.[n]
                    ? '原文图 ' + n
                    : q.figures.length === 1
                      ? '查看照片'
                      : '照片 ' + (i + 1)}
                </a>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
export function Evidence({ ui }: { ui: Campus }) {
  const room = ui.room
  if (!room) return null
  return (
    <>
      <div className="sheet-heading">
        <h2>照片依据</h2>
        <Close onClick={ui.dismiss} />
      </div>
      <div className="scroll-body info-body evidence">
        <button className="evidence-image" onClick={() => ui.open('album', room.id)}>
          <img src={roomImage(room.id, true)} alt={room.title + '模型渲染'} />
          <span>
            模型渲染图
            <Maximize2 size={15} />
          </span>
        </button>
        <div className="overline">{room.building}</div>
        <h3>{room.title}</h3>
        <div className="tags">
          <span>{room.year}</span>
          <span>{room.scope}</span>
        </div>
        <p>{room.basis}</p>
        <p className="small-note">室内尺寸和空间关系依照片估算，未拍到的区域没有推演为完整楼层。</p>
        {room.place && (
          <button className="primary" onClick={() => ui.run((s) => s.outside(true))}>
            <MapPin size={16} />
            查看楼栋位置
          </button>
        )}
        <h4>查阅原始资料</h4>
        <References room={room} />
        <p className="small-note">点击链接访问原站。若直链失效，可通过文章标题查看照片。</p>
      </div>
    </>
  )
}
export function Album({ ui }: { ui: Campus }) {
  const id = ui.overlay?.filter || rooms[0].id
  const open = ui.open
  const room = roomById.get(id) ?? rooms[0]
  const index = rooms.indexOf(room)
  const pointer = useRef<[number, number] | null>(null)
  function advance(direction: number) {
    open('album', rooms[(index + direction + rooms.length) % rooms.length].id)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        const direction = e.key === 'ArrowRight' ? 1 : -1
        open('album', rooms[(index + direction + rooms.length) % rooms.length].id)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [index, open])
  return (
    <>
      <div className="sheet-heading">
        <h2>室内图册</h2>
        <span className="index-number">
          {index + 1} / {rooms.length}
        </span>
        <button className="album-list" onClick={() => ui.open('rooms')}>
          全部内景
        </button>
        <Close onClick={ui.dismiss} />
      </div>
      <div className="photo-reader">
        <figure
          className="album-image"
          onPointerDown={(e) => {
            if (!e.isPrimary) return
            e.currentTarget.setPointerCapture(e.pointerId)
            pointer.current = [e.clientX, e.clientY]
          }}
          onPointerUp={(e) => {
            if (!pointer.current) return
            const dx = e.clientX - pointer.current[0],
              dy = e.clientY - pointer.current[1]
            pointer.current = null
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) advance(dx < 0 ? 1 : -1)
          }}
          onPointerCancel={() => {
            pointer.current = null
          }}
        >
          <img src={roomImage(room.id, true)} draggable={false} alt={room.title + '三维渲染'} />
        </figure>
        <div className="album-meta">
          <div>
            <small>
              {room.building}　·　{room.year}
            </small>
            <h3>{room.title}</h3>
          </div>
          <div className="pager">
            <IconButton icon={ChevronLeft} label="上一张" onClick={() => advance(-1)} />
            <IconButton icon={ChevronRight} label="下一张" onClick={() => advance(1)} />
          </div>
        </div>
        <p className="album-notes">{room.basis}</p>
        <div className="album-links">
          {!ui.view.failed && (
            <button className="primary" onClick={() => ui.visit(room.id)}>
              <DoorOpen size={16} />
              进入三维场景
            </button>
          )}
          <a
            className="secondary"
            href={roomImage(room.id, true)}
            download={room.building + '-' + room.title + '.jpg'}
          >
            <Download size={16} />
            保存图片
          </a>
          <a className="raw" target="_blank" rel="noreferrer" href={roomImage(room.id, true)}>
            原尺寸
            <ArrowUpRight size={15} />
          </a>
        </div>
        <details key={room.id}>
          <summary>照片依据</summary>
          <References room={room} />
        </details>
      </div>
    </>
  )
}
