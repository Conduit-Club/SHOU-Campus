import fs from 'node:fs/promises'
const { rooms, sources } = JSON.parse(await fs.readFile('src/content/rooms.json', 'utf8'))
const { cameras, sites, files } = JSON.parse(await fs.readFile('reports/models.json', 'utf8'))
const base = 'https://campus.shoumc.com/'
const text = [
  '# 室内场景与照片依据',
  '',
  '[在线导览](' +
    base +
    '?room=list)　·　[图册](' +
    base +
    '?album=theatre)　·　[项目说明](../README.md)　·　[来源与授权](SOURCES.md)',
  '',
  '共 ' +
    rooms.length +
    ' 个场景、' +
    cameras +
    ' 个机位。' +
    rooms.filter((r) => r.place).length +
    ' 个场景对应 ' +
    sites +
    ' 个室外地点，其余保留为独立样本。不同年代或活动布置分别计数，同一地点可能对应多个片段。',
  '',
  '点选场景名可进入三维空间。每份 GLB 使用局部坐标，包含机位和行走数据。出处链接指向原文。具体参考图和估算范围可在每个场景的「照片依据」以及 [资料清单](../src/content/rooms.json) 查阅。',
  '',
]
const groups = ['图文', '场馆', '教学', '生活', '社区', '会议', '周边']
text.push(groups.map((g) => '[' + g + '](#' + g + ')').join(' · '), '')
for (const g of groups) {
  text.push(
    '## ' + g,
    '',
    '| 所在地 | 场景 | 时间与范围 | 机位 | 文件 | 出处 |',
    '| --- | --- | --- | ---: | --- | --- |'
  )
  for (const r of rooms.filter((q) => q.group === g)) {
    const row = files.find((t) => t.group === 'rooms' && t.id === r.id)
    if (!row) throw Error('Missing GLB ' + r.id)
    const place = r.place ? '[' + r.building + '](' + base + '?view=' + r.place + ')' : r.building + '（独立）'
    const label = '[' + r.title + '](' + base + '?room=' + r.id + ')'
    const links =
      '[预览](../public/media/interiors/' + r.id + '.jpg) · [GLB](../public/models/rooms/' + r.id + '.glb)'
    const refs = r.photos.map(({ ref }, i) => '[' + (i + 1) + '](' + sources[ref].url + ')').join(' · ')
    text.push('| ' + [place, label, r.year + ' · ' + r.scope, row.cameras, links, refs].join(' | ') + ' |')
  }
  text.push('')
}
await fs.writeFile('docs/INTERIORS.md', text.join('\n'))
console.log(rooms.length, 'catalogue rows')
