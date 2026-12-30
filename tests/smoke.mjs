import { serve } from '../tools/shared/server.mjs'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'

const { rooms } = JSON.parse(await fs.readFile('src/content/rooms.json', 'utf8'))
const { places, photos } = JSON.parse(await fs.readFile('src/content/places.json', 'utf8'))
const record = process.argv.includes('--record')
const imagesPath = record ? 'docs/previews' : 'tmp/screens'
const report = { checks: [], faults: [], external: [], pages: [], pass: false }
const ok = (condition, label, data) => {
  assert(condition, label + ' ' + JSON.stringify(data ?? ''))
  report.checks.push(label)
}
const delay = (n) => new Promise((r) => setTimeout(r, n))
const ready = (p) =>
  p.waitForFunction(
    () => window.campusDiagnostics?.inspect().view.ready && !window.campusDiagnostics?.inspect().view.loading,
    null,
    { timeout: 35000 }
  )
const waitRoom = (p, id) =>
  p.waitForFunction(
    (key) =>
      window.campusDiagnostics.inspect().view.room === key && !window.campusDiagnostics.inspect().view.loading,
    id ?? null,
    { timeout: 12000 }
  )
const inspect = (p) => p.evaluate(() => window.campusDiagnostics.inspect())
const stats = (p) => p.evaluate(() => window.campusDiagnostics.inspect().view)
const btn = (p, name) => p.getByRole('button', { name, exact: true }).first()
const artifact = async (p, key) => {
  await p.waitForTimeout(335)
  await p.screenshot({ path: imagesPath + '/' + key + '.jpg', quality: 94, animations: 'disabled' })
}
const snapshot = async (p) => {
  const wait = p.waitForEvent('download')
  await p.keyboard.press('p')
  const file = await wait
  const raw = await fs.readFile(await file.path())
  return [raw.toString('ascii', 1, 4), raw.readUInt32BE(16), raw.readUInt32BE(20)]
}
async function visit(browser, url, label, args = '', opt = {}) {
  const page = await browser.newPage({ viewport: { width: 1376, height: 860 }, acceptDownloads: true, ...opt })
  page.setDefaultTimeout(10000)
  page.on('pageerror', (e) => report.faults.push([label, String(e.stack || e).slice(0, 480)]))
  page.on('console', (m) => {
    if (m.type() === 'error' || /WebGL: INVALID|GL_INVALID|Shader Error|WebGL warning/.test(m.text()))
      report.faults.push([label, m.text().slice(0, 450)])
  })
  const models = []
  page.on('request', (r) => {
    const u = new URL(r.url())
    if (u.pathname.endsWith('.glb')) models.push(u.pathname)
    if (u.protocol.startsWith('http') && u.origin !== new URL(url).origin) report.external.push(r.url())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) report.faults.push([r.url(), r.status()])
  })
  page.setDefaultNavigationTimeout(35000)
  await page.goto(url + '?diagnostics=1' + args)
  await ready(page)
  report.pages.push({ label, models })
  return { p: page, models }
}
async function settle(p) {
  await p.waitForTimeout(450)
  await p.waitForFunction(() => !window.campusDiagnostics.inspect().detail?.pending.length, null, {
    timeout: 16000,
  })
  await p.waitForTimeout(275)
}
async function desktop(browser, url) {
  const { p, models } = await visit(browser, url, 'desktop', '', { viewport: { width: 1100, height: 844 } })
  await settle(p)
  const first = await inspect(p)
  ok(first.view.place === 'heart' && first.render.triangles > 50000, 'campus rendered from GLB', first.render)
  ok(!models.some((k) => k.includes('/rooms/')), 'no indoor models loaded at startup')
  ok(
    first.detail.models.includes('overview') &&
      first.detail.models.includes('landmark') &&
      !first.detail.proxies.includes('landmark'),
    'first refinement replaces the landmark proxy',
    first.detail
  )
  ok(first.detail.wallSegments > 100, 'wall intersections were decoded')
  await artifact(p, 'desktop')
  await btn(p, '关于项目').click()
  const about = await p.locator('dialog .about-copy').innerText()
  ok(
    about.includes('Moeary + gpt6.3astra persistent') &&
      about.includes('CC BY-NC 4.0') &&
      about.includes('商业使用必须事先联系上海海洋大学'),
    'public credits, license and university contact'
  )
  ok(
    about.indexOf('碎碎念') > about.indexOf('CC BY-NC') &&
      about.includes('BlockBlender') &&
      about.includes('Mineways') &&
      (await p.locator('a.post').count()) === 2,
    'author note follows credits with both original posts'
  )
  await artifact(p, 'about')
  await p.locator('.notes h3').scrollIntoViewIfNeeded()
  await p.locator('.about-copy').evaluate((el) => {
    el.scrollTop = el.scrollHeight
  })
  await artifact(p, 'notes')
  await btn(p, '关闭').click()
  await p.setViewportSize({ width: 1512, height: 944 })
  await artifact(p, 'wide')
  await p.setViewportSize({ width: 1100, height: 844 })
  await delay(420)
  const head = await stats(p)
  await p.mouse.click(548, 320)
  await p.waitForSelector('.sheet.building')
  ok(
    (await p.locator('dialog h3').innerText()).includes('图文信息中心'),
    'building picker works from the aerial camera'
  )
  await p.click('.building-entry')
  ok(
    (await p.locator('[data-room=reading]').count()) === 1 && !(await p.locator('[data-room=pool]').count()),
    'building lists only its own rooms'
  )
  await p.click('[data-room=reading]')
  await waitRoom(p, 'reading')
  const a = await inspect(p)
  // Reproduce the room effect confirming the closed overlay just
  // after the visitor presses W. A real pause must still cancel input.
  await p.keyboard.down('w')
  try {
    await p.evaluate(() => window.campusDiagnostics.pause(false))
    await p.waitForFunction((z) => z - window.campusDiagnostics.inspect().camera[2] >= 1, a.camera[2], {
      timeout: 2500,
    })
    const stopped = await p.evaluate(() => {
      const stage = window.campusDiagnostics
      stage.pause(true)
      stage.pause(false)
      return stage.inspect().camera[2]
    })
    await p.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    const moved = await inspect(p)
    ok(
      moved.view.room === 'reading' && a.camera[2] - moved.camera[2] >= 1,
      'move down an indoor aisle',
      moved.camera
    )
    ok(moved.camera[2] === stopped, 'pause clears the held indoor key')
  } finally {
    await p.keyboard.up('w')
  }
  await p.mouse.move(449, 391)
  await p.mouse.down()
  await p.mouse.move(666, 475, { steps: 7 })
  await p.mouse.up()
  ok(Math.abs((await inspect(p)).yaw - a.yaw) > 0.13, 'drag to turn indoors')
  await p.keyboard.press('r')
  await p.keyboard.press('2')
  ok((await stats(p)).angle === 1, 'number keys select saved GLB cameras')
  await btn(p, '照片依据').click()
  ok((await p.locator('.references section a').count()) >= 2, 'source page and individual reference images')
  await artifact(p, 'sources')
  await p.click('.evidence-image')
  ok(await p.locator('.album-image img').isVisible(), 'HD frame in gallery')
  await p.keyboard.press('ArrowRight')
  ok((await p.locator('.album-meta h3').textContent()).includes('抹香鲸'), 'keyboard gallery paging')
  await p.keyboard.press('Escape')
  await p.keyboard.press('Escape')
  await waitRoom(p)
  ok((await stats(p)).place === head.place, 'return to the original campus location')
  await btn(p, '查找地点').click()
  await artifact(p, 'places')
  const waterside = p.locator('.place-tile:is([data-place=ship],[data-place=timber],[data-place=south]) img')
  await waterside.last().scrollIntoViewIfNeeded()
  const previews = await waterside.evaluateAll(async (list) =>
    Promise.all(
      list.map(async (img) => {
        await img.decode()
        return img.naturalWidth
      })
    )
  )
  ok(previews.length === 3 && previews.every((w) => w > 0), 'Waterside highlights have rendered thumbnails')
  const field = p.locator('input[aria-label=搜索]')
  await field.fill('近邻宝')
  ok((await p.locator('.place-item').count()) === 2, 'Both collection points are searchable')
  await field.fill('七道门')
  ok((await p.locator('.place-item').count()) === 7, 'historic gates are searchable')
  for (const [i, id] of ['gate', 'two', 'three', 'four', 'five', 'junction'].entries()) {
    await field.fill(i + 1 + '号门')
    const entry = p.locator('.place-item [data-place=' + id + ']')
    ok((await entry.count()) === 1, 'Numbered entrance ' + (i + 1))
    if (id === 'five') ok((await entry.innerText()).includes('常闭'), 'Gate 5 indicates closure before selection')
  }
  await field.fill('升旗台')
  const flags = await p
    .locator('.place-item [data-place]')
    .evaluateAll((items) => items.map((el) => el.dataset.place))
  ok(
    flags.length === 2 && flags.includes('flag') && flags.includes('eastFlag'),
    'Both tracks have a flag platform'
  )
  for (const [query, place] of [
    ['西操场升旗台', 'flag'],
    ['东体旗台', 'eastFlag'],
    ['国旗广场', 'plazaFlag'],
    ['下沉步道', 'plazaSteps'],
    ['百年校训', 'motto'],
    ['镜湖观景台', 'mottoDeck'],
    ['常年关闭', 'five'],
    ['环形广场', 'jingCourt'],
    ['海资学院东门', 'marineEast'],
    ['共享区中巷', 'sharedLane'],
    ['共享区圆厅', 'sharedRound'],
    ['南端骑楼', 'sharedSouth'],
    ['22号楼侧坡', 'a22'],
    ['第15小区东侧下沉楼梯', 'fourteenSteps'],
    ['文科大楼西侧入口', 'humanitiesWest'],
    ['文科大楼北门', 'humanitiesRear'],
    ['信息工程大楼背院', 'infoYard'],
    ['水生科研楼临河入口', 'aquaticNorth'],
    ['元鼎楼', 'marine'],
    ['水生生物博物馆', 'marine'],
    ['鱼类标本馆', 'marine'],
    ['行政楼后院入口', 'adminCourt'],
    ['行政楼地下车库入口', 'adminRamp'],
    ['海洋科技大楼南侧弯坡', 'oceanRamp'],
    ['第三餐厅西侧石径', 'thirdWest'],
    ['第三餐厅北侧送货坡道', 'thirdRamp'],
    ['培训中心北侧坡道', 'trainingSlope'],
    ['B001', 'b26'],
    ['32号楼台阶', 'a32'],
    ['35号楼架空层', 'a35'],
    ['生活区物业管理办公室', 'a68'],
    ['能源管理部', 'a76'],
    ['充电车棚', 'aCharge'],
    ['79号楼门洞', 'a79'],
    ['一教桥下门', 'firstCourt'],
    ['一教转角门', 'firstTurn'],
    ['二教临水门', 'secondShore'],
    ['二教折廊楼梯', 'secondStair'],
    ['二教连廊下门', 'secondLink'],
    ['二教蓝色广场', 'secondBlue'],
    ['三教玻璃门厅', 'b23'],
    ['四教玻璃门厅', 'b19'],
    ['三教北翼入口', 'thirdArch'],
    ['四教北翼入口', 'fourthArch'],
    ['三教圆洞门', 'thirdMoon'],
    ['三教连廊旁侧门', 'thirdSide'],
    ['四教东侧坡道', 'fourthSide'],
    ['一餐外梯', 'firstSteps'],
    ['一餐东门', 'firstEast'],
    ['临湖转角外梯', 'marineSteps'],
    ['苏友楼西门', 'suyouWest'],
    ['苏友楼南门', 'b5'],
    ['苏友楼月洞', 'suyouMoon'],
    ['苏友楼临湖窗', 'suyouNorth'],
    ['北楼西端外梯', 'north16'],
    ['渔政206登船梯', 'boarding'],
    ['木弯桥', 'timber'],
    ['西岸水湾栈道', 'westPond'],
    ['亲水汀步', 'ford'],
    ['贝壳广场', 'shell'],
    ['水华路站', 'shuihua'],
    ['斑马线', 'crosswalk'],
    ['上海市立吴淞水产专科学校', 'heritage3'],
    ['厦门水产学院', 'heritage5'],
    ['饮水思源', 'founders'],
    ['元鼎骨', 'fishBone'],
    ['复校纪念石', 'reopening'],
    ['渔歌', 'fishers'],
    ['绞钢机', 'winch'],
    ['六分仪', 'sextant'],
    ['渔权即海权', 'seaRights'],
    ['风华正茂', 'youth'],
    ['走向世界', 'globe'],
    ['雏鸟振翅', 'fledgling'],
    ['公共实验楼A楼', 'b15'],
    ['公共实验室东门', 'b15'],
    ['公共实验楼西门', 'publicWest'],
    ['公共实验楼南门', 'publicSouth'],
    ['学海路廊下', 'publicPass'],
    ['公共实验室东院', 'publicEastCourt'],
    ['公共实验室西院', 'publicWestCourt'],
    ['科教实训基地正门', 'b37'],
    ['科研与实训', 'b38'],
    ['实训内院', 'practiceCourt'],
    ['实训拱门楼', 'b39'],
    ['实训南楼', 'b40'],
    ['实训东侧小楼', 'b55'],
    ['河边红顶房', 'b186'],
    ['实训北侧用房', 'b187'],
    ['气象观测场', 'weatherField'],
    ['百叶箱', 'weatherField'],
    ['明湖东湾', 'mingBay'],
    ['白栏杆', 'mingRail'],
    ['图书馆南侧', 'mingRail'],
    ['明湖圆台', 'mingPad'],
    ['明湖汀步', 'mingPool'],
    ['临水木道', 'mingPool'],
    ['气象观测用房', 'b163'],
    ['邮局', 'b44'],
    ['水产与生命学院C楼', 'b56'],
    ['生命学院D楼', 'b56'],
    ['国家水生动物病原库', 'b56'],
    ['水产与生命学院E楼', 'b21'],
    ['图书馆南门', 'librarySouth'],
    ['图文南翼柱廊', 'readingGallery'],
    ['图文东翼门廊', 'readingReturn'],
    ['图文西平台', 'libraryWest'],
    ['六教外廊', 'sixthGallery'],
    ['东看台', 'standEast'],
    ['门诊部', 'clinic'],
    ['六教停车场', 'sixthCharger'],
    ['西看台下沉通道', 'standWest'],
    ['看台座席', 'standEast'],
    ['东体弧形楼梯', 'stadiumStair'],
    ['图文北门', 'libraryNorth'],
    ['校史馆外楼梯', 'archiveStair'],
    ['C楼月洞门', 'cMoon'],
    ['骆肇荛', 'luo'],
    ['水产与生命学院 A 楼', 'b33'],
    ['水产学院北门', 'waterNorth'],
    ['水产与生命学院Ａ楼北门', 'waterNorth'],
    ['水产楼外梯', 'waterNorth'],
    ['水产学院连廊', 'waterLink'],
    ['水产与生命学院 B 楼内院', 'waterGarden'],
    ['朱元鼎铜像', 'zhu'],
    ['水产与生命学院 B 楼', 'b34'],
    ['食品学院北楼', 'b20'],
    ['食品学院A楼', 'b32'],
    ['食品学院B楼', 'b35'],
    ['食品学院 Ｂ 楼内院', 'foodGarden'],
    ['食品学院 B 楼东门', 'foodEast'],
    ['食院花架', 'foodGarden'],
    ['食品学院东门', 'foodEast'],
    ['食品学院C楼', 'b20'],
    ['本科生近邻宝', 'b2'],
    ['研究生近邻宝', 'b184'],
    ['B区快递', 'b184'],
    ['4号楼', 'b68'],
    ['A25', 'b140'],
    ['二十五号楼', 'b140'],
    ['A区35号楼', 'b141'],
    ['A100', 'b90'],
    ['B6', 'b7'],
    ['B区11号楼', 'b8'],
    ['Ｂ区学生公寓十一号楼', 'b8'],
    ['B15', 'b46'],
    ['B区16号楼', 'b166'],
    ['B区17号楼', 'b166'],
    ['B18', 'b46'],
    ['B区19号楼', 'b46'],
    ['B20', 'b166'],
  ]) {
    await field.fill(query)
    ok(
      (await p.locator('.place-item').count()) === 1 &&
        (await p.locator('[data-place=' + place + ']').count()) === 1,
      query + ' resolves to ' + place
    )
  }
  for (const q of ['公共实验室', '公共实验楼']) {
    await field.fill(q)
    const labHits = await p
      .locator('.place-item [data-place]')
      .evaluateAll((items) => items.map((el) => el.dataset.place).sort())
    ok(
      labHits.join() === 'b15,publicEastCourt,publicPass,publicSouth,publicWest,publicWestCourt',
      q + ' finds both courts, the three entrances and gallery'
    )
  }
  await field.fill('科教实训基地')
  const practiceHits = await p
    .locator('.place-item [data-place]')
    .evaluateAll((items) => items.map((el) => el.dataset.place).sort())
  ok(
    practiceHits.join() === 'b186,b187,b37,b38,b39,b40,b55,practiceCourt',
    '科教实训基地 lists all seven buildings and the rear courtyard'
  )
  // Use the same padded codes as the gate signs and the entrance table.
  // Searching a single-digit court must also exclude its teen counterpart.
  const dormQueries = new Map()
  for (const place of places.filter((p) => /^第\d+小区$/.test(p.title))) {
    dormQueries.set(place.title, place.id)
    for (const n of place.residenceNumbers ?? []) dormQueries.set('A' + String(n).padStart(3, '0'), place.id)
    for (const n of place.northUnits ?? []) dormQueries.set('B' + String(n).padStart(3, '0'), place.id)
  }
  for (const [q, id] of dormQueries) {
    await field.fill(q)
    const hits = await p
      .locator('.place-item [data-place]')
      .evaluateAll((items) => items.map((el) => el.dataset.place))
    assert.deepEqual(hits, [id], q + ' must identify one court')
  }
  ok(dormQueries.size === 18 + 119, 'all 119 padded dormitory numbers and 18 court names resolve uniquely')
  await field.fill('信息工程大楼')
  ok(
    (await p.locator('[data-place=new]').count()) === 1 && !(await p.locator('.place-inside').count()),
    'unverified building has no interior action'
  )
  await field.fill('游泳馆')
  await p.click('[data-place=b30]')
  await delay(180)
  ok((await stats(p)).place === 'b30', 'choose searched location')
  await p.keyboard.press('i')
  ok((await p.locator('.room-card').count()) === rooms.length, 'room catalogue count')
  await artifact(p, 'directory')
  await field.fill('第十八小区')
  ok((await p.locator('.room-card').count()) === 2, 'Chinese district numbers')
  for (const [name, ids] of [
    ['第一小区', ['commonOne']],
    ['第四小区', ['energyRoom']],
    ['第八小区', ['commonEight', 'newLoft', 'washCorner']],
  ]) {
    await field.fill(name)
    const hits = await p
      .locator('.room-card [data-room]')
      .evaluateAll((items) => items.map((el) => el.dataset.room))
    ok(hits.length === ids.length && ids.every((id) => hits.includes(id)), name + ' room list', hits)
  }
  await field.fill('四教')
  ok((await p.locator('[data-room=fourWest]').count()) === 1, 'abbreviated classroom search')
  await field.fill('不存在的楼层')
  ok(
    (await p.isVisible('.empty-results')) && !(await p.locator('.room-card').count()),
    'unknown space has no default geometry'
  )
  await field.fill('游泳馆')
  await field.press('Enter')
  await waitRoom(p, 'pool')
  await artifact(p, 'pool')
  await p.keyboard.press('m')
  await artifact(p, 'section')
  await p.mouse.click(550, 422)
  ok((await stats(p)).plan, 'pool water blocks plan-based landing')
  await p.keyboard.press('m')
  const file = await snapshot(p)
  ok(file[0] === 'PNG' && file[1] > 1600, 'indoor screenshot without controls', file)
  await p.keyboard.press('Escape')
  await waitRoom(p)
  await p.keyboard.press('m')
  await artifact(p, 'map')
  await btn(p, '周边').click()
  await p.locator('[data-marker=smu]').click()
  await btn(p, '室内 2').click()
  ok(
    (await p.locator('.room-card').count()) === 2 && (await p.locator('[data-room=maritime]').count()) === 1,
    'map links to the correct neighbouring library'
  )
  await p.keyboard.press('Escape')
  await p.keyboard.press('2')
  ok((await stats(p)).mode === 'plan', 'orthographic plan')
  await p.keyboard.press('l')
  await p.waitForSelector('.pin')
  ok((await p.locator('.pin').count()) > 2, 'place labels')
  await p.keyboard.press('l')
  await p.keyboard.press('3')
  await p.waitForTimeout(190)
  ok((await stats(p)).mode === 'walk', 'ground mode')
  await btn(p, '查找地点').click()
  await field.fill('第二教学楼')
  await p.click('[data-place=b13]')
  await p.waitForSelector('.enter-prompt')
  ok((await stats(p)).nearby === 'b13', 'walk to the second teaching building before entering', await stats(p))
  await p.keyboard.press('e')
  await p.waitForSelector('[data-room=banyanCourt]')
  await p.click('[data-room=banyanCourt]')
  await waitRoom(p, 'banyanCourt')
  await artifact(p, 'banyan')
  await p.keyboard.press('m')
  await p.mouse.click(550, 380)
  ok(
    !(await stats(p)).plan && Math.abs((await inspect(p)).camera[1] - 1.62) < 0.02,
    'land on a walkable point from the balcony'
  )
  await btn(p, '照片依据').click()
  await btn(p, '查看楼栋位置').click()
  await waitRoom(p)
  ok((await stats(p)).place === 'b13' && (await stats(p)).mode === 'orbit', 'locate the exterior from a room')
  await p.keyboard.press('4')
  await p.waitForSelector('.comparison')
  await p.locator('.comparison input').fill('32')
  ok((await p.locator('.comparison input').inputValue()) === '32', 'compare real aerial with the 3D model')
  await artifact(p, 'comparison')
  await p.keyboard.press(']')
  ok((await stats(p)).ref === 1, 'switch comparison viewpoint')
  await p.keyboard.press('1')
  await p.locator('.brand').click()
  await delay(1650)
  await btn(p, '日间').click()
  await btn(p, '夜间').click()
  ok((await stats(p)).options.time === 'night', 'night lighting')
  await artifact(p, 'night')
  await p.click('[data-testid=menu]')
  await artifact(p, 'tools')
  await p.getByRole('switch', { name: '周边建筑' }).click()
  ok(
    !(await stats(p)).options.city && (await p.getByRole('switch', { name: '推定街区' }).isDisabled()),
    'dependent layer control'
  )
  await btn(p, '流畅').click()
  await btn(p, '关闭').click()
  ok((await inspect(p)).quality === 0, 'manual quality')
  await p.keyboard.press('h')
  ok(!(await p.isVisible('.brand')), 'hide chrome')
  await p.keyboard.press('h')
  const outdoor = await snapshot(p)
  ok(outdoor[0] === 'PNG' && outdoor[1] > 1600, 'exterior snapshot', outdoor)
  await btn(p, '飞行导览').click()
  await delay(445)
  ok((await stats(p)).playing, 'flyover begins')
  await btn(p, '结束导览').click()
  ok(!(await stats(p)).playing, 'flyover can be interrupted')
  await p.close()
}
async function mobile(browser, url) {
  const { p } = await visit(browser, url, 'mobile', '', {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2.25,
  })
  const cdp = await p.context().newCDPSession(p)
  const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  async function swipe(x, y, u, v) {
    await touch('touchStart', [{ x, y }])
    for (let i = 1; i <= 8; i++) {
      await touch('touchMove', [{ x: x + (u * i) / 8, y: y + (v * i) / 8 }])
      await delay(36)
    }
    await touch('touchEnd', [])
  }
  await settle(p)
  await artifact(p, 'mobile')
  await btn(p, '关于项目').tap()
  await p.waitForSelector('.about-copy')
  ok(
    await p.locator('.about-copy').evaluate((b) => b.scrollWidth <= b.clientWidth + 1),
    'no horizontal overflow in phone credits'
  )
  await btn(p, '关闭').tap()
  const first = await inspect(p)
  ok(
    first.detail.proxies.length >= 3 && first.detail.active.length < 10,
    'phone retains distant proxies',
    first.detail
  )
  await btn(p, '查找地点').tap()
  const input = p.locator('input[aria-label=搜索]')
  ok((await input.boundingBox()).width > 222, 'phone search field width')
  await p.tap('.tabs button:nth-child(2)')
  await artifact(p, 'mobile-rooms')
  await p.tap('.tabs button:nth-child(3)')
  await artifact(p, 'mobile-map')
  await p.tap('.map-options button:last-child')
  await btn(p, '放大地图').tap()
  await btn(p, '关闭').tap()
  await btn(p, '更多操作').tap()
  await btn(p, '黄昏').tap()
  ok((await stats(p)).options.time === 'dusk', 'mobile lighting from menu')
  await btn(p, '更多操作').tap()
  await btn(p, '日间').tap()
  await p.tap('.mobile-mode')
  await p.tap('button[data-mode=photo]:visible')
  await p.waitForSelector('.comparison')
  await artifact(p, 'mobile-comparison')
  await btn(p, '完整画面').tap()
  const compare = await p.locator('.comparison').boundingBox()
  ok(Math.abs(compare.width / compare.height - 16 / 9) < 0.025, 'mobile full frame photo comparison', compare)
  await p.tap('.mobile-mode')
  await p.tap('button[data-mode=orbit]:visible')
  await btn(p, '室内导览').tap()
  await p.tap('[data-room=theatre]')
  await waitRoom(p, 'theatre')
  await btn(p, '照片依据').tap()
  await p.tap('.evidence-image')
  await artifact(p, 'mobile-gallery')
  const img = await p.locator('.album-image').boundingBox()
  await swipe(img.x + img.width * 0.8, img.y + img.height * 0.5, -155, 0)
  ok((await p.textContent('.album-meta h3')).includes('泳池'), 'swipe in mobile gallery')
  await btn(p, '上一张').tap()
  await p.waitForFunction(() => document.querySelector('.album-meta h3').textContent.includes('海剧场'), null, {
    timeout: 1500,
  })
  ok(true, 'quick reversal after gallery swipe')
  await btn(p, '关闭').tap()
  await btn(p, '俯看').tap()
  await btn(p, '回到室内').tap()
  await p.setViewportSize({ width: 844, height: 390 })
  await delay(260)
  await artifact(p, 'landscape')
  await btn(p, '室内目录').tap()
  await btn(p, '关闭').tap()
  await btn(p, '返回校园').tap()
  await waitRoom(p)
  await settle(p)
  const code = await p.evaluate(() => document.querySelector('canvas').getContext('webgl2').getError())
  ok(code === 0, 'rotate from theatre and release its materials', code)
  await p.setViewportSize({ width: 390, height: 844 })
  await btn(p, '室内导览').tap()
  await p.tap('[data-room=reading]')
  await waitRoom(p, 'reading')
  const pos = await inspect(p),
    pad = await p.locator('.stick').boundingBox()
  ok(!!pad, 'mobile joystick available')
  await swipe(pad.x + pad.width * 0.5, pad.y + pad.height * 0.5, 0, -41)
  const after = await inspect(p)
  ok(Math.abs(pos.camera[2] - after.camera[2]) > 0.13, 'joystick advances in a room')
  await swipe(70, 412, 165, 12)
  const look = await inspect(p)
  ok(Math.abs(look.yaw - after.yaw) > 0.1, 'touch look is independent of stick')
  const pinch = (type, r) =>
    touch(
      type,
      r
        ? [
            { id: 1, x: 195 - r, y: 356 },
            { id: 2, x: 195 + r, y: 356 },
          ]
        : []
    )
  await pinch('touchStart', 42)
  for (const r of [56, 67, 76, 84, 102]) {
    await pinch('touchMove', r)
    await delay(35)
  }
  await pinch('touchEnd', 0)
  const zoom = await inspect(p)
  ok(look.fov - zoom.fov > 8 && Math.abs(look.yaw - zoom.yaw) < 0.02, 'pinch zoom preserves direction')
  await btn(p, '室内目录').tap()
  await p.tap('[data-room=pool]')
  await waitRoom(p, 'pool')
  await artifact(p, 'mobile-pool')
  await btn(p, '返回校园').tap()
  await waitRoom(p)
  await p.evaluate(() => window.campusDiagnostics.option('quality', 'economy'))
  for (const [id, mode, layer] of [
    ['b163', 'walk', 'housing'],
    ['b38', 'orbit', 'housing'],
    ['west', 'orbit', 'sports'],
    ['flag', 'walk', 'sports'],
    ['crosswalk', 'walk', 'plaza'],
    ['motto', 'walk', 'plaza'],
  ]) {
    // Start from the far model so the unload margin cannot hide a missing district.
    await p.evaluate(() => window.campusDiagnostics.choose('all', 'plan', true))
    await p.waitForFunction((key) => window.campusDiagnostics.inspect().detail.proxies.includes(key), layer)
    await p.evaluate(([id, mode]) => window.campusDiagnostics.choose(id, mode, true), [id, mode])
    await p.waitForFunction((key) => window.campusDiagnostics.inspect().detail.active.includes(key), layer, {
      timeout: 30000,
    })
    const target = await inspect(p)
    if (id === 'motto') {
      const [x, , z] = target.camera
      const { width, height } = p.viewportSize()
      // Allow the four characters, including the edges of the outer two,
      // to fit from the forecourt without backing into the ring road.
      const halfWidth =
        (((x - 329 + (-286 - z)) * Math.SQRT1_2 + 2.6) * Math.tan((target.fov * Math.PI) / 360) * width) / height
      ok(halfWidth > 7 && target.fov <= 83, 'all four motto characters fit in portrait')
    }
    ok(
      target.view.place === id && target.quality === 0 && !target.detail.proxies.includes(layer),
      'phone loads ' + layer + ' for ' + id + ' in economy mode'
    )
  }
  await p.evaluate(() => window.campusDiagnostics.option('quality', 'auto'))
  for (const [width, height] of [
    [320, 609],
    [768, 1024],
    [844, 390],
    [912, 650],
    [1024, 768],
    [1100, 844],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height })
    await delay(135)
    if (width === 844) ok((await inspect(p)).fov === 67, 'landscape restores the outdoor walk lens')
    const boxes = await p.evaluate(() => {
      const names = ['.brand', '.desktop-modes', '.header-tools', '.station', '.dock', '.open-map', '.rail']
      const visible = names
        .map((n) => ({ n, b: document.querySelector(n)?.getBoundingClientRect() }))
        .filter((k) => k.b?.width)
      const failures = []
      for (const [i, { b, n }] of visible.entries()) {
        if (b.x < 0 || b.y < 0 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1)
          failures.push(n + ' outside')
        for (const o of visible.slice(i + 1)) {
          const c = o.b
          if (b.left < c.right && c.left < b.right && b.top < c.bottom && c.top < b.bottom) failures.push([n, o.n])
        }
      }
      return failures
    })
    ok(!boxes.length, 'toolbar clearance at ' + width + 'x' + height, boxes)
  }
  await p.close()
}
async function library(browser, url) {
  const { p, models } = await visit(browser, url, 'all rooms', '&room=theatre&angle=2&quality=low', {
    viewport: { width: 768, height: 480 },
  })
  await delay(210)
  ok(
    (await stats(p)).angle === 2 && models.length === 1 && models[0].endsWith('/theatre.glb'),
    'direct room address fetches exactly one GLB',
    models
  )
  const results = []
  for (const { id, building } of rooms) {
    const one = await p.evaluate(async (id) => {
      const stage = window.campusDiagnostics
      const wait = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const check = () => document.querySelector('canvas').getContext('webgl2').getError()
      await stage.indoors(id)
      const initial = stage.inspect()
      const cameras = initial.view.angles.length
      let valid = initial.view.room === id && initial.roomValid,
        errors = check(),
        moved = 0
      for (let j = 0; j < cameras; j++) {
        stage.spot(j)
        await wait()
        const a = stage.inspect()
        valid &&= a.camera.every(Number.isFinite) && a.roomValid && a.view.angle === j && a.render.triangles > 0
        errors += check()
        stage.joystick(0.31, 1)
        await wait()
        stage.joystick(0, 0)
        const b = stage.inspect()
        if (Math.hypot(b.camera[0] - a.camera[0], b.camera[2] - a.camera[2]) > 0.001) moved++
        valid &&= b.roomValid
        errors += check()
      }
      stage.cutaway()
      await wait()
      valid &&= stage.inspect().view.plan
      errors += check()
      const o = stage.inspect()
      return { id, valid, cameras, moved, errors, geometries: o.memory.geometries, textures: o.memory.textures }
    }, id)
    results.push(one)
    ok(one.valid && !one.errors && one.cameras > 0, building + ' / ' + id, one)
  }
  const count = results.reduce((s, x) => s + x.cameras, 0)
  report.rooms = results
  ok(
    count === JSON.parse(await fs.readFile('reports/models.json', 'utf8')).cameras,
    'all authored camera slots exercised',
    count
  )
  ok(
    models.every((m) => m.includes('/rooms/')),
    'indoor-only session does not require exterior assets'
  )
  const overlap = await p.evaluate(async () => {
    const s = window.campusDiagnostics
    await Promise.all([s.indoors('pool'), s.indoors('theatre'), s.indoors('reading')])
    await new Promise((r) => setTimeout(r, 150))
    return s.inspect().view.room
  })
  ok(overlap === 'reading', 'only the newest room wins an overlapping load')
  await p.evaluate(() => window.campusDiagnostics.outside())
  await ready(p)
  await settle(p)
  ok(
    !(await stats(p)).room && (await inspect(p)).detail?.active.includes('land'),
    'direct entry can exit into the campus'
  )
  await p.close()
}
async function world(browser, url) {
  const { p } = await visit(browser, url, 'all places', '&view=heart&mode=walk', {
    viewport: { width: 892, height: 560 },
  })
  await settle(p)
  const ids = places.map((q) => q.id)
  const groups = [...new Set(rooms.map((r) => r.place).filter(Boolean))]
  const tests = await p.evaluate(async (ids) => {
    const out = [],
      driver = window.campusDiagnostics
    for (const id of ids) {
      driver.choose(id, 'walk', true)
      await new Promise((r) => requestAnimationFrame(() => r()))
      const a = driver.inspect()
      out.push([
        id,
        a.view.place,
        a.view.nearby,
        a.camera.every(Number.isFinite),
        document.querySelector('canvas').getContext('webgl2').getError(),
      ])
    }
    return out
  }, ids)
  report.ground = tests
  ok(
    tests.every(([id, place, , valid, error]) => id === place && valid && !error),
    'all ground locations can be selected'
  )
  const mismatch = tests.filter(([id, , near]) => groups.includes(id) && id !== near)
  ok(!mismatch.length, 'all corresponding ground locations have indoor access', mismatch)
  const unexpected = tests.filter(
    ([id, , near]) => ['new', 'lifeB', 'living', 'b20', 'b35', 'b42', 'b43', 'c6'].includes(id) && near
  )
  ok(!unexpected.length, 'unverified apartment and faculty buildings have no false indoor entry', unexpected)
  for (const [i, item] of photos.entries()) {
    await p.evaluate((i) => window.campusDiagnostics.photo(i), i)
    await p.waitForFunction((id) => {
      const image = document.querySelector('.comparison img')
      return image?.src.includes('/' + id + '.jpg') && image.naturalWidth > 400
    }, item.id)
    ok((await stats(p)).ref === i, 'aerial frame ' + item.id)
  }
  await p.evaluate(() => window.campusDiagnostics.choose('all', 'plan', true))
  await settle(p)
  const distant = await inspect(p)
  ok(
    distant.detail.proxies.length >= 6 && distant.detail.active.length < 6,
    'far plan uses low detail tiers',
    distant.detail
  )
  await p.evaluate(() => window.campusDiagnostics.choose('entrance', 'orbit', true))
  await settle(p)
  const close = await inspect(p)
  ok(
    close.detail.tiers[2] > 0 &&
      close.detail.active.includes('landmark') &&
      !close.detail.proxies.includes('landmark'),
    'near position uses high detail and near trees',
    close.detail
  )
  ok(close.detail.missing.length === 0, 'all requested outdoor layers available')
  await p.close()
}
async function failover(browser, url) {
  const p = await browser.newPage({ viewport: { width: 800, height: 620 } })
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (name, ...args) {
      return name === 'webgl2' ? null : get.call(this, name, ...args)
    }
  })
  await p.goto(url)
  await p.waitForSelector('.failed')
  await btn(p, '查看室内图册').click()
  await p.click('[data-room=theatre]')
  await p.waitForFunction(() => document.querySelector('.album-image img')?.naturalWidth > 0)
  ok(!(await p.isVisible('.album-links button.primary')), 'WebGL-free image fallback is accessible')
  await p.close()
  const q = await browser.newPage({ viewport: { width: 1040, height: 700 } })
  await q.route('**/campus/landmark.glb', (r) => r.abort())
  await q.goto(url + '?diagnostics=1')
  await ready(q)
  await settle(q)
  const low = await inspect(q)
  ok(
    low.detail.missing.includes('landmark') && low.detail.proxies.includes('landmark') && low.render.triangles > 0,
    'missing detail GLB leaves the base campus visible'
  )
  await q.close()
}

const cases = { desktop, mobile, library, world, failover }
const subset = process.argv.slice(2).filter((s) => s !== '--record')
for (const id of subset) assert(Object.hasOwn(cases, id), 'Unknown test group ' + id)
await fs.mkdir(imagesPath, { recursive: true })
await fs.mkdir('reports', { recursive: true })
await fs.mkdir('tmp', { recursive: true })
try {
  await serve(async (b, url) => {
    for (const [id, run] of Object.entries(cases)) {
      if (subset.length && !subset.includes(id)) continue
      console.log('Start', id)
      try {
        await run(b, url)
        console.log(id, 'complete, checks', report.checks.length)
      } catch (e) {
        for (const p of b.contexts().flatMap((c) => c.pages()))
          await p.screenshot({ path: 'tmp/error-' + id + '.png' }).catch(() => {})
        throw e
      }
    }
  })
  ok(report.faults.length === 0, 'no WebGL, browser or local resource errors', report.faults.slice(0, 4))
  ok(report.external.length === 0, 'no external requests while browsing')
  report.pass = true
} catch (e) {
  report.faults.push(e.stack?.slice(0, 1200))
  console.error(e.stack?.slice(0, 780), report.checks.length, report.checks.at(-1))
  process.exitCode = 1
} finally {
  console.log(report.checks.length, 'checks. Passed:', report.pass)
  const dest = subset.length
    ? 'tmp/partial-' + subset.join('-') + '.json'
    : record
      ? 'reports/browser.json'
      : 'tmp/browser.json'
  await fs.writeFile(dest, JSON.stringify(report, null, 2) + '\n')
}
