// 网页“关于”的文字集中在此。修改 notes 数组即可更新“碎碎念”，无需重新生成模型。
export const project = {
  name: 'SHOU Campus',
  title: '上海海洋大学临港校区三维漫游',
  credits: 'Moeary + gpt6.3astra persistent',
  home: 'https://campus.shoumc.com/',
  repo: 'https://github.com/Conduit-Club/SHOU-Campus',
  school: 'https://www.shou.edu.cn/',
  license: 'CC BY-NC 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans',
  intro:
    '从图文广场出发，绕明湖走一圈，也可以进二教看看榕树。这里用历史航拍、校园地图和公开照片，记录了不同时期的临港校区。',
  technology: ['React', 'TypeScript', 'Three.js', 'WebGL 2', 'GLB', 'Meshopt'],
  articles: [
    {
      title: '逃离Unity：用Web开发、无人机和3D高斯泼溅把建筑塞进网页',
      url: 'https://moeary.github.io/posts/把现实塞进网页里-无人机航拍-点云-3D高斯泼溅与WebXR开发指南/',
    },
    { title: '图生3D大模型介绍以及横向对比', url: 'https://moeary.github.io/posts/图生3D大模型介绍以及横向对比/' },
  ],
}

export const notes = [
  '说来挺绕的。我最早跟大家在 MC 里复刻海大，满脑子想的都是怎么把学校搬进游戏。后来折腾 BlockBlender、Mineways，一会儿想把模型变成方块，一会儿又想把搭好的方块搬回 Blender。折腾了半天，进去了又出来了（笑）。',
  '有些问题，平时在学校里走上几百遍都不会想。比如图文广场这几圈台阶到底有多宽？从二教楼上往下看，两棵榕树挡住了多少视线？真到自己动手搭的时候，才会把同一张照片翻来覆去看。',
  '后来我又去研究无人机航拍、点云、3D 高斯泼溅、WebXR，还写过一篇图生 3D 模型的横向对比。那会儿我就觉得，要是以后做个模型只需要拍几张照片，自己做游戏得省多少事啊。',
  '我是真没想到，这个“以后”来得这么快。',
  '这次把以前的存档和航拍翻出来，再对着照片用代码一栋栋建。看到网页里连二教的榕树、海剧场的挑台都出来了，我的第一反应是，啊？我们当年一群人没能干完的活，居然就这么给干完了？',
  '当然，点进目录一看，还是有不少地方没拍到。没照片的先空着。哪天有同学逛到这里，发现“哎，这间教室我上过课，桌子明明是另一种摆法”，那就太好了。要是刚好还有张旧照片，欢迎来发个 Issue。',
  '还有一点私心。以前总担心做项目的人一毕业，后面接手的同学连环境都配不起来。现在希望大家拿到一个链接就能逛，想动手的人也能看明白，一栋楼、一个房间地接着往下做。',
]
