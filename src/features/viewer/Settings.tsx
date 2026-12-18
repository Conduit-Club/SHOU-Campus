import {
  Camera,
  CircleHelp,
  Ellipsis,
  EyeOff,
  Fullscreen,
  Image,
  Info,
  Layers,
  MoonStar,
  Orbit,
  RotateCcw,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import { Close } from '../../components/Controls'
import type { Campus } from '../../app/useCampus'
import type { Options, TimeOfDay } from '../../engine/contracts'
import { Modes, times } from './Toolbar'

type Flag = { [K in keyof Options]: Options[K] extends boolean ? K : never }[keyof Options]
const switches: [Flag, string][] = [
  ['pins', '地点标注'],
  ['boundary', '校区范围线'],
  ['forest', '乔木与灌丛'],
  ['props', '行人、车辆和路灯'],
  ['city', '周边建筑'],
  ['extra', '推定街区'],
  ['reflection', '水面倒影'],
]
const levels = [
  ['auto', '自动'],
  ['economy', '流畅'],
  ['high', '精细'],
] as const
function Lighting({ ui }: { ui: Campus }) {
  return (
    <div className="options-inline">
      {(Object.keys(times) as TimeOfDay[]).map((key) => {
        const { text, icon: Icon } = times[key]
        return (
          <button
            key={key}
            aria-pressed={ui.view.options.time === key}
            onClick={() => ui.run((s) => s.option('time', key))}
          >
            <Icon size={16} />
            {text}
          </button>
        )
      })}
    </div>
  )
}
export function Settings({ ui }: { ui: Campus }) {
  const { view: v, active: s } = ui
  const opts = v.options
  if (ui.overlay?.panel === 'modes')
    return (
      <>
        <div className="sheet-heading">
          <h2>浏览模式</h2>
          <Close onClick={ui.dismiss} />
        </div>
        <div className="padded">
          <Modes ui={ui} />
        </div>
      </>
    )
  if (ui.overlay?.panel === 'time')
    return (
      <>
        <div className="sheet-heading">
          <h2>光照时段</h2>
          <Close onClick={ui.dismiss} />
        </div>
        <div className="padded">
          <Lighting ui={ui} />
        </div>
      </>
    )
  const tools: [string, LucideIcon, () => void][] = [
    ['保存画面', Camera, () => ui.run((s) => void s.snapshot())],
    [
      ui.full ? '退出全屏' : '全屏',
      Fullscreen,
      () => {
        ui.dismiss()
        void ui.toggleFull()
      },
    ],
    [
      '隐藏界面',
      EyeOff,
      () => {
        ui.setClean(true)
        ui.dismiss()
      },
    ],
    ['复位', RotateCcw, () => ui.run((s) => s.reset())],
    ['渲染图册', Image, () => ui.open('album', v.room || 'theatre')],
    ['漫游指南', CircleHelp, () => ui.open('help')],
    ['关于项目', Info, () => ui.open('about')],
  ]
  if (!ui.room && v.mode === 'orbit')
    tools.splice(3, 0, [v.spinning ? '停止环绕' : '自动环绕', Orbit, () => ui.run((s) => s.spin())])
  const layerFirst = ui.overlay?.filter === 'layers'
  const layers = !ui.room && v.mode !== 'photo' && (
    <section className="preferences">
      <h3>
        <Layers size={17} />
        场景图层
      </h3>
      <div className="toggles">
        {switches.map(([key, name]) => (
          <button
            key={key}
            role="switch"
            aria-checked={opts[key]}
            disabled={key === 'extra' && !opts.city}
            onClick={() => s?.option(key, !opts[key])}
          >
            {name}
            <i />
          </button>
        ))}
      </div>
      <p className="small-note">推定街区按地块近似建模。流畅模式会简化反射与阴影。</p>
    </section>
  )
  return (
    <>
      <div className="sheet-heading">
        <h2>{layerFirst ? '场景设置' : '更多操作'}</h2>
        <Close onClick={ui.dismiss} />
      </div>
      <div className="scroll-body settings">
        {layerFirst && layers}
        <section className="toolbox">
          {tools.map(([label, Icon, fn]) => (
            <button key={label} onClick={fn}>
              <Icon size={20} />
              {label}
            </button>
          ))}
        </section>
        {!ui.room && (
          <section className="preferences">
            <h3>
              <MoonStar size={17} />
              光照时段
            </h3>
            <Lighting ui={ui} />
          </section>
        )}
        <section className="preferences">
          <h3>
            <Sparkles size={17} />
            渲染质量
          </h3>
          <div className="options-inline">
            {levels.map(([key, label]) => (
              <button key={key} onClick={() => s?.option('quality', key)} aria-pressed={opts.quality === key}>
                {label}
              </button>
            ))}
          </div>
          <p className="small-note">自动模式会根据设备和移动时的帧耗时调节细节与分辨率。</p>
        </section>
        {!layerFirst && layers}
      </div>
    </>
  )
}
export function Guide({ ui }: { ui: Campus }) {
  return (
    <>
      <div className="sheet-heading">
        <h2>漫游指南</h2>
        <Close onClick={ui.dismiss} />
      </div>
      <div className="scroll-body guide">
        <h3>浏览校园</h3>
        <p>拖动画面环顾，滚轮或双指开合缩放。鸟瞰时右键拖动或双指平移，双击地面移动焦点。点选建筑可查看说明。</p>
        <p>
          漫游时用 WASD、方向键或屏幕摇杆行走。靠近有资料的建筑可按 E 进入。按 M 打开地图，选择目的地后点「前往」。
        </p>
        <h3>走进室内</h3>
        <p>
          按 I 打开目录，选择房间。进入后按数字键切换机位。按 M
          俯看，点选空地或过道落脚。「照片依据」列出该处的原始资料和估算范围。
        </p>
        <h3>实景对照</h3>
        <p>
          拖动分界线比较航拍与模型。照片来自不同年份，摄像机由画面控制点近似拟合。保存画面会导出无界面的模型截图。
        </p>
        <dl>
          {[
            ['1 / 2 / 3 / 4', '鸟瞰、俯视、漫游、实景对照'],
            ['Shift', '加快移动'],
            ['Q / E', '鸟瞰下降、升高'],
            ['/ · I', '查找地点、室内目录'],
            ['[ / ]', '前一处、后一处'],
            ['L / M', '室外标注、地图或室内俯看'],
            ['空格 / R', '自动环绕、复位'],
            ['P / H / F', '保存画面、隐藏界面、全屏'],
            ['Esc', '关闭面板或逐层返回'],
          ].map(([key, title]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{title}</dd>
            </div>
          ))}
        </dl>
        <h3>模型与资料</h3>
        <p>
          依据校方总平图、历史航拍和公开照片进行视觉复原。尺度、照明、窗景及绿化为近似。没有实景依据的室内区域暂时留空，未配准的样本单独展示。
        </p>
        <p>
          地图数据 ©{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
            OpenStreetMap 贡献者
          </a>{' '}
          · ODbL。天空来自 Poly Haven，采用 CC0。场景用于观赏，实际通行请以校内指引为准。
        </p>
        <p className="guide-tip">
          点右上角 <Ellipsis size={17} /> 可以切换时段、图层和画质。
        </p>
      </div>
    </>
  )
}
