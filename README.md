<h1 align="center">SHOU Campus · 上海海洋大学临港校区</h1>

<p align="center">沿明湖走到图文广场，去二教看看那两棵榕树。</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-0b7783?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.9" />
  <img src="https://img.shields.io/badge/Three.js-r180-24292F?style=flat-square&logo=threedotjs&logoColor=white" alt="Three.js r180" />
  <img src="https://img.shields.io/badge/Vite-7-6C57D6?style=flat-square&logo=vite&logoColor=white" alt="Vite 7" />
  <img src="https://img.shields.io/badge/GLB-Meshopt-006C60?style=flat-square" alt="GLB + Meshopt" />
  <img src="https://img.shields.io/badge/Pixi-pnpm_10-47745E?style=flat-square" alt="Pixi + pnpm 10" />
  <img src="https://img.shields.io/badge/Cloudflare-Workers-D96519?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare Workers" />
</p>

<p align="center">
  <strong><a href="https://campus.shoumc.com/">进入校园</a></strong>　·　
  <a href="https://campus.shoumc.com/?room=list">室内导览</a>　·　
  <a href="https://campus.shoumc.com/?view=heart&amp;mode=photo">航拍对照</a>　·　
  <a href="https://campus.shoumc.com/?about=1">关于与碎碎念</a>　·　
  <a href="https://github.com/Conduit-Club/SHOU-Campus/issues">反馈与补图</a>
</p>

![电脑端鸟瞰图文信息中心与明湖](docs/previews/wide.jpg)

在浏览器里逛海大。项目从早期 Minecraft 校园复刻、历年航拍和校方公开资料出发，用程序生成建筑、道路、桥梁与家具，导出成可以独立更新的 GLB。电脑和手机共用一套场景，打开链接即可浏览。

## 技术栈

| 层次 | 选型与用途 |
| --- | --- |
| 界面 | **React 19、TypeScript、Vite**。地点检索、地图、室内目录和资料页按需展开。 |
| 渲染 | **Three.js、WebGL 2**。管理相机、日夜光照、水面、室内反射和步行碰撞。 |
| 模型 | **glTF 2.0 二进制文件（GLB）、Meshoptimizer、GPU 实例化**。先加载校园远景，再按视距切换细节层。室内按房间读取。 |
| 开发 | **Pixi** 锁定 Node.js 24、pnpm 10 和 Python 3.13。pnpm 管理前端和建模工具依赖，Python 用于临时处理与核查。 |
| 验证与发布 | Playwright、Khronos glTF Validator、Cloudflare Workers Static Assets。 |

## 可以去哪里

| 路线 | 直接打开 |
| --- | --- |
| 明湖核心区 | [图文广场](https://campus.shoumc.com/?view=plaza&mode=walk) · [元月桥](https://campus.shoumc.com/?view=arch&mode=walk) · [图书馆入口](https://campus.shoumc.com/?room=atrium) |
| 上课的路 | [二教中庭](https://campus.shoumc.com/?room=banyanCourt) · [三教走廊](https://campus.shoumc.com/?room=thirdPass) · [四教东厅](https://campus.shoumc.com/?room=eastLobby) |
| 下课以后 | [一餐](https://campus.shoumc.com/?room=blueDiner) · [游泳馆](https://campus.shoumc.com/?room=pool) · [海剧场楼座](https://campus.shoumc.com/?room=theatre&angle=2) |
| 西体育场一带 | [第 16 小区北楼西端外梯](https://campus.shoumc.com/?view=north16&mode=walk) · [第 16 小区院门](https://campus.shoumc.com/?view=b57&mode=walk) · [水上活动中心](https://campus.shoumc.com/?view=wharf&mode=walk) |
| [沿水边走](docs/SURVEY.md#滨水步道与场地高差) | [渔政船登船梯](https://campus.shoumc.com/?view=boarding&mode=walk) · [水上活动中心南侧木弯桥](https://campus.shoumc.com/?view=timber&mode=walk) · [亲水汀步](https://campus.shoumc.com/?view=ford&mode=walk) · [贝壳广场](https://campus.shoumc.com/?view=shell&mode=walk) |
| 镜湖沿岸 | [五教门洞](https://campus.shoumc.com/?view=c5&mode=walk) · [信息学院折返坡道](https://campus.shoumc.com/?view=it&mode=walk) · [海资学院东门](https://campus.shoumc.com/?view=marineEast&mode=walk) · [临湖转角外梯](https://campus.shoumc.com/?view=marineSteps&mode=walk) |
| 餐厅与公寓 | [一餐西院外梯](https://campus.shoumc.com/?view=firstSteps&mode=walk) · [二餐架空通道](https://campus.shoumc.com/?view=b16&mode=walk) · [三餐南门](https://campus.shoumc.com/?view=b4&mode=walk) · [第 14 小区门厅](https://campus.shoumc.com/?view=b8&mode=walk) · [第 15 小区东侧下沉楼梯](https://campus.shoumc.com/?view=fourteenSteps&mode=walk) · [第 17 小区北门](https://campus.shoumc.com/?view=b46&mode=walk) · [第 18 小区东南门](https://campus.shoumc.com/?view=b166&mode=walk) |
| 生活区小路 | [四小区 32 号楼直梯](https://campus.shoumc.com/?view=a32&mode=walk) · [八小区物业办公室](https://campus.shoumc.com/?view=a68&mode=walk) · [九小区能源管理部](https://campus.shoumc.com/?view=a76&mode=walk) · [九、十小区充电车棚](https://campus.shoumc.com/?view=aCharge&mode=walk) |
| 上元路 | [共享区南端骑楼](https://campus.shoumc.com/?view=sharedSouth&mode=walk) · [中巷](https://campus.shoumc.com/?view=sharedLane&mode=walk) · [北端圆厅](https://campus.shoumc.com/?view=sharedRound&mode=walk) |
| 换个角度 | [全校俯视](https://campus.shoumc.com/?view=all&mode=plan&boundary=1) · [明湖黄昏](https://campus.shoumc.com/?view=ming&time=dusk) · [飞行导览](https://campus.shoumc.com/?tour=1) |

目前收录 **217 个室外地点、11 组历史航拍对照、91 个室内场景、204 个室内机位**。69 个室内场景能关联到 31 个室外地点，其中包括三所邻校的图书馆。另有 22 个场景尚未准确定位，单列为独立样本。

![二教双榕树中庭](docs/previews/banyan.jpg)

<p align="center">
  <img width="30%" src="docs/previews/mobile.jpg" alt="手机端漫游首页" />
  <img width="30%" src="docs/previews/mobile-rooms.jpg" alt="手机端室内导览" />
  <img width="30%" src="docs/previews/mobile-pool.jpg" alt="手机端泳池内景" />
</p>

### 怎么看

- 在电脑上拖动环顾，滚轮缩放。按 `1` 至 `4` 切换鸟瞰、俯视、漫游和实景对照。按 `/` 搜索地点，按 `I` 打开室内目录。
- 搜索 `1号门` 至 `6号门` 可查看[各门口的场景和通路](docs/SURVEY.md#六座校门)。模型中五号门常闭，仍可沿上元路前往共享区圆楼。搜索 `校训墙` 可从广场走到题字前，沿两侧台阶登上 `镜湖观景台`。
- 搜索 `升旗台` 可选择东西两处操场。选 `西操场升旗台` 可从中轴看北弯道，选 `东操场升旗台` 可查看三根旗杆和面向跑道的台阶。搜索 `斑马线` 后切换到漫游，沿六号门外的人行道直行可到上元路口。搜索 `气象观测场` 可查看西岸的百叶箱和观测小径。
- 搜索 `A025`、`二十五号楼`、`B017` 或 `B区17号楼` 可定位到所在小区。不带分区的楼号默认查 A 区。点选楼栋可看入口方向。[18 个小区](docs/SURVEY.md#学生小区与楼门朝向)各留一处院门。第 6、9 小区的中排可南北穿楼，进出小区仍须穿过宿管楼。第 12、15 小区从北侧单层门厅进入，其余小区从单层宿管楼的中央通道入院。第 18 小区可查看 B16 的乒乓球俱乐部和 B17 的瑜伽室。
- 搜索 `东操场入口` 后切换到漫游，从西看台北端沿铺装走进跑道。搜索 `东看台` 可从北端楼梯走到座席，搜索 `东体弧形楼梯` 可沿另一侧外廊进入三个编号口，搜索 `六教外廊` 可从外廊穿过门洞到西看台。搜索 `西看台下沉通道` 可从跑道下楼，穿过看台走到第六教学楼西面。搜索 `校门诊部` 可到南侧外廊，门位待核。搜索 `六教停车场` 可查看牧海桥边的充电车棚。校墙、院栏和球场围网会挡住行人，关闭「校区范围线」只会隐藏辅助线。[围栏与出入口图示](docs/SURVEY.md#校界与出入口)列出了模型中保留的通道和推定部分。
- 在「精选」末尾可进入渔政船、木弯桥和示范园。搜索 `登船梯` 进入地面漫游，上梯后向左转可沿两舷绕行。搜索 `亲水汀步`、`水湾栈道` 或 `贝壳广场`，可查看水边的不同标高。
- 搜索 `体育馆`，从玻璃廊下的转角台阶进入柱廊，沿墙上楼。搜索 `游泳馆`，面向正门从左侧缓坡上到门厅，沿墙绕过转角可从侧梯下到后场。也可沿一教圆厅、苏友楼南门和水院西岸查看[入口高差与水院台地](docs/SURVEY.md#入口高差与水院台地)。
- 在手机上单指环顾，双指缩放。地面漫游和室内模式提供摇杆。画面不流畅时，可在「更多 → 渲染质量」中选择「流畅」。
- 点选楼体查看建筑信息。在地面看到入内提示时可按 `E`，进入后按 `M` 俯看房间并选择落脚点。`Esc` 逐层返回，`P` 保存纯模型截图。
- 想知道一间教室是照着哪张照片做的，打开「照片依据」。要查模型和出处，可看 [室内逐项索引](docs/INTERIORS.md)。不支持 WebGL 2 的设备仍可查看渲染图册。

<details>
<summary>展开查看校内建筑、实景对照与室内俯看</summary>

![上海海洋大学临港校区的西操场升旗台、六号门、学生小区、一教、水院、海剧场、共享区和信息工程大楼](docs/previews/exterior.jpg)

![实景对照](docs/previews/comparison.jpg)

![去顶俯看泳池](docs/previews/section.jpg)

</details>

## 本地开发

先安装 [Pixi](https://pixi.sh/)，再运行以下命令。仓库包含可直接加载的模型，首次启动无需重新建模。

```sh
git clone https://github.com/Conduit-Club/SHOU-Campus.git
cd SHOU-Campus
pixi install --locked
pixi run setup
pixi run dev
```

打开终端打印的本地地址，默认使用 [localhost:5173](http://127.0.0.1:5173/)。模型通过 HTTP 按需载入，请使用开发或预览服务。

| 想做的事 | 入口 |
| --- | --- |
| 修改署名、关于页或感想 | [src/content/about.ts](src/content/about.ts) |
| 补充室内照片依据 | [src/content/rooms.json](src/content/rooms.json) |
| 核对室外点位 | [现场与影像依据](docs/SURVEY.md) · [建筑坐标和长宽表](reports/exterior.md) · [GeoJSON 轮廓](reports/exterior.geojson) |
| 调整建筑和房间 | [程序化建模源码](tools/bake/authoring/) · [开发与导出指南](docs/DEVELOPMENT.md) |
| 运行 Python 临时脚本 | [scratch](scratch/README.md) |
| 构建、检查、预览 | `pixi run build`、`pixi run test`、`pixi run preview` |
| 验证模型或测量性能 | `pixi run audit-models`、`pixi run bench` |

## 复原范围和贡献

不同时间的照片会反映翻修、季节变化和临时活动布置。缺少内景依据的建筑保留外观，未拍到的楼层与通道暂时留空。室内采用局部坐标，门口按钮用于切换场景。模型供观赏和研究，实际位置、尺寸与通行条件以现场为准。

如果你记得某个教室原来的样子，或发现某栋楼的位置有误，欢迎 [提交 Issue](https://github.com/Conduit-Club/SHOU-Campus/issues)。请写明楼名、房号或拍摄方向、大致年份和差异。补图时只提交有权公开的素材，并遮挡人脸、证件和私人信息。

## 制作与许可

**Moeary + gpt6.3astra persistent**　·　[潮涌核心社 · Conduit Club](https://github.com/Conduit-Club)

本项目由爱好者制作，非校方官方发布。原创部分采用 [CC BY-NC 4.0 国际许可协议](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans)。非商业分享与改编请注明署名、项目地址、许可链接及修改情况。

**商业使用必须事先联系[上海海洋大学](https://www.shou.edu.cn/)，并另行取得相关权利人的许可。** 校名、学校标识、第三方照片及软件依赖各归相应权利人。地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，遵循 ODbL 1.0。

[许可说明](LICENSE) · [资料来源与复原边界](docs/SOURCES.md) · [第三方软件声明](public/THIRD_PARTY_NOTICES.txt) · [制作感想](https://campus.shoumc.com/?about=1)
