import index from './places.json'
import interiors from './rooms.json'

export type Place = {
  id: string
  title: string
  short: string
  pin: number[]
  walk: number[]
  pose: number[]
  words?: string
  caption?: string
  photo?: string
  external?: boolean
  residenceNumbers?: number[]
  northUnits?: number[]
}
export type Room = (typeof interiors.rooms)[number]
export type Photo = (typeof index.photos)[number]
export type Reference = {
  url: string
  title: string
  images: Record<string, string>
  articleFigures?: Record<string, string>
}
export const initial = 'heart'
export const places: Place[] = index.places
export const photos = index.photos
export const byId = Object.fromEntries(places.map((p) => [p.id, p])) as Record<string, Place>
export const pins = index.pins.map((id) => byId[id])
export const highlights = index.highlights.map((id) => byId[id])
export const rooms = interiors.rooms
export const sources = interiors.sources as Record<string, Reference>
export const roomById = new Map(rooms.map((r) => [r.id, r]))
export const locationRooms = new Map<string, Room[]>()
for (const r of rooms)
  if (r.place) {
    const collection = locationRooms.get(r.place) ?? []
    collection.push(r)
    locationRooms.set(r.place, collection)
  }
export const roomsAt = (id: string | null) =>
  id ? (locationRooms.get(id === 'entrance' ? 'heart' : id) ?? []) : []
export const isPlace = (id: string | null): id is string => !!id && Object.hasOwn(byId, id)
export const displayTitle = (p: Place) => (p.id === 'entrance' ? p.short : p.title)
export const category = (p: Place) => {
  if (p.external) return '周边'
  if (/校门|号门|湖|岛|桥|路|门 · |公园|船|广场|观景|果园|堤|示范园|观测场/.test(p.title)) return '景观'
  if (/球场|体育|运动|操场|游泳|活动中心|文化中心|校史/.test(p.title)) return '场馆'
  if (/宿舍|生活|公寓|小区|餐厅|快递|共享/.test(p.title)) return '生活'
  return '教学'
}
const cn = '零一二三四五六七八九'
function normalize(s: string) {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s·第号室]/g, '')
    .replace(/一百/g, '100')
    .replace(/([一二三四五六七八九])?十([一二三四五六七八九])?/g, (_, tens, ones) =>
      String((tens ? cn.indexOf(tens) : 1) * 10 + (ones ? cn.indexOf(ones) : 0))
    )
    .replace(/[一二三四五六七八九]/g, (n) => String(cn.indexOf(n)))
}
function aliases(s: string) {
  return s
    .replace('教学楼', '教')
    .replace('学生公寓', '寝室宿舍')
    .replace('餐厅', '餐食堂')
    .replace('学术文化中心', '海剧场剧院礼堂')
    .replace('图文信息中心', '图文中心图书馆')
}
const placeText = new Map(
  places.map((p) => [
    p.id,
    normalize([p.title, p.words, p.short, aliases(p.title), p.title.replace('餐厅', '食堂')].join('|')),
  ])
)
// A full college building name selects that wing even when a stop
// inside its court or beside its door also contains the name.
const facultyBlocks = new Map(
  places.filter((p) => /学院\s*[A-Z]\s*楼$/.test(p.title)).map((p) => [normalize(p.title), p.id])
)
const roomText = new Map(
  rooms.map((p) => [
    p.id,
    normalize(
      [
        p.title,
        p.building,
        p.year,
        p.scope,
        p.group,
        aliases(p.building),
        p.place === 'marine' ? byId.marine.short : '',
        p.building.replace('餐厅', '食堂'),
        p.id === 'specimens' ? '鲸鱼 水生生物博物馆' : p.id === 'banyanCourt' ? '榕树天井' : '',
      ].join('|')
    ),
  ])
)
// A community name must match as a whole. Some interior samples apply
// to a pair of communities (4、5) or an inclusive range (6 至 11).
const community = /^(\d{1,2})小区$/
const roomCommunities = new Map(
  rooms.map((r) => [r.id, /(\d{1,2})(?:([、至])(\d{1,2}))?小区/.exec(normalize(r.building))])
)
export function matchesPlace(p: Place, q: string) {
  const query = normalize(q)
  const court = community.exec(query)
  const wing = facultyBlocks.get(query)
  if (wing) return p.id === wing
  if (court) return p.title === '第' + Number(court[1]) + '小区'
  // A residence number identifies one community. Substring search would
  // otherwise make 4号楼 match 14号楼 and 40号楼 as well.
  const residence = /^(?:a区?(?:学生公寓)?(\d{1,3})[楼栋]?|(\d{1,3})[楼栋])$/.exec(query)
  if (residence) return !!p.residenceNumbers?.includes(Number(residence[1] ?? residence[2]))
  const north = /^b区?(?:学生公寓)?(\d{1,3})[楼栋]?$/.exec(query)
  if (north) return !!p.northUnits?.includes(Number(north[1]))
  return !!placeText.get(p.id)?.includes(query)
}
export function matchesRoom(p: Room, q: string) {
  const query = normalize(q)
  const court = community.exec(query)
  if (!court) return !!roomText.get(p.id)?.includes(query)
  const scope = roomCommunities.get(p.id)
  if (!scope) return false
  const n = Number(court[1]),
    first = Number(scope[1]),
    last = Number(scope[3] ?? scope[1])
  return scope[2] === '至' ? n >= first && n <= last : n === first || n === last
}
export const imageAt = (ref: Reference, index: number) => {
  const caption = ref.articleFigures?.[index]
  return caption ? ref.url + '#:~:text=' + encodeURIComponent(caption) : ref.images[index]
}
export const stopImage = (id: string) => asset('media/stops/tile-' + id + '.jpg')
export const roomImage = (id: string, full = false) =>
  asset('media/' + (full ? 'interiors/' : 'rooms/') + id + '.jpg')
export const photoImage = (id: string) => asset('media/frames/' + id + '.jpg')
export function asset(path: string) {
  return new URL(import.meta.env.BASE_URL + path, document.baseURI).href
}
