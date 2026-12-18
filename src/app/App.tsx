import { lazy, Suspense, type CSSProperties } from 'react'
import { ChevronLeft, ChevronRight, RefreshCw, Images } from 'lucide-react'
import { Toolbar } from '../features/viewer/Toolbar'
import { byId, photoImage, photos } from '../content/catalog'
import { useCampus, type Campus } from './useCampus'
import { useKeys } from './keys'
const Panels = lazy(() => import('./Panels'))

function Comparison({ ui }: { ui: Campus }) {
  const p = photos[ui.view.ref]
  return (
    <div className="comparison" style={{ '--split': ui.split + '%' } as CSSProperties}>
      <img src={photoImage(p.id)} alt={p.title + '航拍'} draggable="false" />
      <div className="divider">
        <i>
          <ChevronLeft size={15} />
          <ChevronRight size={15} />
        </i>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={0.1}
        aria-label="调整实景与模型分界线"
        value={ui.split}
        onChange={(e) => ui.setSplit(Number(e.target.value))}
      />
      {ui.split > 15 && <span className="before">实景 · {p.year}</span>}
      {ui.split < 85 && <span className="after">三维模型</span>}
    </div>
  )
}
export function App() {
  const ui = useCampus()
  useKeys(ui)
  const { view: v } = ui
  const comparing = !ui.room && v.mode === 'photo'
  return (
    <main
      className={
        'experience' +
        (ui.clean ? ' clean' : '') +
        (comparing ? ' compare' : '') +
        (ui.wide ? ' fit-full' : '') +
        (ui.room ? ' within' : '')
      }
      ref={ui.viewport}
      data-mode={v.mode}
      data-time={v.options.time}
    >
      <div className="world">
        <canvas ref={ui.canvas} tabIndex={0} aria-label="上海海洋大学临港校区三维场景" data-testid="world" />
        {comparing && v.ready && <Comparison ui={ui} />}
      </div>
      {v.ready && !v.failed && (
        <>
          {!ui.clean &&
            !ui.room &&
            ui.pins.map((p) => (
              <button className="pin" key={p.id} style={{ left: p.x, top: p.y }} onClick={() => ui.select(p.id)}>
                {byId[p.id].short}
              </button>
            ))}
          <Toolbar ui={ui} />
        </>
      )}
      {v.failed ? (
        <div className="splash failed">
          <img src="./mark.svg" alt="" />
          <h1>暂时无法打开三维场景</h1>
          <p>{v.failed}</p>
          <div>
            <button className="primary" onClick={() => location.reload()}>
              <RefreshCw size={16} />
              重试
            </button>
            <button className="secondary" onClick={() => ui.open('rooms')}>
              <Images size={17} />
              查看室内图册
            </button>
          </div>
        </div>
      ) : !v.ready ? (
        <div className="splash" role="status">
          <img src="./mark.svg" alt="" />
          <h1>上海海洋大学</h1>
          <span className="loading-line" />
          <small>{v.loading || '正在进入临港校区'}</small>
        </div>
      ) : (
        v.loading && (
          <div className="waiting" role="status">
            <span className="spinner" />
            {v.loading}
          </div>
        )
      )}
      {ui.overlay && (
        <Suspense fallback={<div className="waiting">正在打开</div>}>
          <Panels ui={ui} />
        </Suspense>
      )}
      {ui.notice && (
        <div role="status" className="toast">
          {ui.notice}
        </div>
      )}
    </main>
  )
}
