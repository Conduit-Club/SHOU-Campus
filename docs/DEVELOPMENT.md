# SHOU Campus 开发指南

## 环境

用 Pixi 管理工具链，用 pnpm 管理 Node 依赖。项目根目录包含两个锁文件。浏览网站不要求安装这些工具。

```sh
pixi install --locked
pixi run setup
pixi run dev
```

工作区锁定 Windows x64、Linux x64 和 Apple Silicon。当前版本在 Windows x64 验证。浏览器渲染需要 WebGL 2。自动化验证和重新导出需要本机的 Chrome、Edge 或兼容的 Chromium。也可设置 `CHROME_PATH` 指定浏览器可执行文件。无头浏览器在独立环境中运行，不使用个人浏览器资料。

- 添加前端依赖可运行 `pixi run pnpm add <包名>`。仅开发时使用的工具加 `-D`，一同提交 package.json 和 pnpm-lock.yaml。
- Python 用于一次性素材核查与清理，在 [scratch](../scratch/README.md) 编写。执行 `pixi run python scratch/check.py` 即可使用当前项目的解释器及 Pillow。需要共享的 Python 依赖通过 `pixi add` 加入工作区。
- 修改用户可见文字时，项目署名、相关文章和个人感想集中在 [about.ts](../src/content/about.ts)。没有必要重新导出模型。

## 目录

```text
SHOU-Campus/
├─ pixi.toml · pixi.lock               工具链、平台和顶层任务
├─ package.json · pnpm-lock.yaml       React、Three.js、测试及构建依赖
├─ src/
│  ├─ app/                             React 入口、键盘、面板和地址参数
│  ├─ components/                      按钮和摇杆
│  ├─ content/                         地点、图片依据与项目信息
│  ├─ features/explore/                检索、地图、相册和证据说明
│  ├─ features/viewer/                 模式、工具栏、设置和关于
│  ├─ engine/assets/                    GLB 读取、材质和资源释放
│  ├─ engine/navigation/                相机、拾取、步行与桥面
│  ├─ engine/rendering/                 渲染、光照、LOD 和画质控制
│  ├─ engine/rooms/                     室内行走、相机、反射和俯视
│  └─ styles/                          主界面、面板和响应式样式
├─ public/
│  ├─ models/campus/                   15 份室外分层 GLB，含碰撞线
│  ├─ models/rooms/                    91 份可独立载入的室内 GLB
│  ├─ navigation/                       拾取、步行与图层使用的平面轮廓
│  └─ media/                            天空、缩略图、历史抽帧及室内渲染图
├─ tools/bake/                          建模参数、离线生成器和压缩流程
├─ tools/shared/                        测试用本地服务器和浏览器
├─ tests/                               交互回归、移动端模拟和性能采样
├─ scratch/                             临时 Python 工作区
├─ docs/ · reports/                     资料、图集与校验结果
└─ wrangler.jsonc                       Cloudflare 静态资源和自定义域名
```

## 模型和运行时

网页仅请求 GLB 模型。输入的校园平面数据、生成脚本和运行时场景隔离。React 管理离散交互状态，Three.js 的相机和动画在引擎内部更新。导航数据按米制近似，X 向东，Y 向上，Z 向南。室内使用各自的局部坐标。

**首屏**先显示地表、校园远景和远景植被。三者共约 7.32 MB，不含 JS、天空、导航图层等。图文信息中心、学院楼、运动场、桥梁和街区按相机位置渐进加载。细节层解码完毕后才隐藏同名远景，加载失败时保留原有轮廓。俯视缩远后重新使用远景层，手机会回收不在使用的细节区。

**植被和生活设施**以 GPU 实例存储。树冠、树干和车辆由距离筛选器切换细节。渲染与墙体截线分离，切换 LOD 不会改变门廊和步行通道的位置。移动时降低部分后处理开销，停稳后恢复。自动画质按空闲时的刷新间隔校准。不同设备的表现以实际帧时间为准。

**进入室内**只加载对应房间。切换时取消未完成的旧请求，释放已退出场景的几何、贴图、阴影和镜面缓冲。直接打开房间链接可跳过室外场景，返回时再加载校园。

### 修改室外

[authoring](../tools/bake/authoring/) 保存 Three.js 程序化建模源码。[layout.js](../tools/bake/authoring/layout.js) 在底图上修正建筑轮廓、高度、楼号和场地范围，供模型、地图、点选与步行共用。架空段应设 `base`，入口留出通道，避免碰撞文件加载前出现无法通过的墙。点位源文件是 [places.js](../tools/bake/authoring/places.js)，`src/content/places.json` 和 `public/navigation/footprints.json` 由生成器维护。

| 区域 | 主要文件 |
| --- | --- |
| 教学科研与海剧场 | `blocks.js`、`first-plan.js`、`first.js`、`water-court.js`、`classroom-plan.js`、`theatre-grounds.js` |
| 学院、科研楼与行政楼 | `faculty-plan.js`、`lakefront-plan.js`、`research-plan.js`、`west-plan.js`、`north-courts.js`、`faculty-courts.js`、`marine-court.js` |
| 图文信息中心 | `library.js`、`tower.js`、`podium.js` |
| 公寓、食堂、活动中心与风雨操场 | `residence.js`、`dormitory.js`、`graduate.js`、`graduate-twins.js`、`graduate-fourteen.js`、`graduate-parcels.js`、`north-housing.js`、`campus-life.js`、`service-plan.js`、`workyards.js` |
| 上元路共享区 | `shangyuan-plan.js`、`shared.js`、`shop-windows.js` |
| 体育场、看台和体育馆 | `sports.js`、`stands.js`、`gym.js`、`gym-*.js`、`natatorium.js`、`pool-steps.js` |
| 校界、院落与场地围栏 | `campus-limit.js`、`enclosure-plan.js`、`barriers.js` |
| 校门、过街与停车 | `gate-one.js`、`gate-six.js`、`parking.js`、`street.js` |
| 桥梁、地面与步道 | `bridges.js`、`terrain.js`、`landmarks.js`、`paths.js`、`paving.js`、`apron-edges.js` |

```sh
pixi run bake campus
pixi run audit-models
pixi run pnpm exec node tests/exterior.mjs
```

路灯、长椅、汽车和自行车的碰撞范围由 `street.js` 写入 GLB。每种设施只在一组实例上存储 `lod.footprint`，每个圆用局部横向、纵向和半径表示。`Population.register` 按实例的朝向、比例和位移还原占地，烘焙行人落脚点和浏览器漫游共用这一套数据。调整位置后用室外测试复查路中与两侧、人行横道、门厅和台阶。

各区的坐标基准、影像日期和比对范围见[外景核对记录](SURVEY.md)。校验时用两级 GLB 的俯投影核对导航轮廓，结果写入[建筑坐标和长宽表](../reports/exterior.md)，并输出[可叠加到 WGS84 底图的轮廓](../reports/exterior.geojson)。调试时可搜索「升旗台」和「斑马线」，或使用 `?view=flag` 与 `?view=crosswalk&mode=walk`。

斜坡使用 `Kit.ramp`。入口的矩形台阶和平台用 `Kit.tread` 建模，生成器会把同一组件的世界坐标、宽深、朝向和顶面高度写入步行数据。海剧场的扇形台阶使用 `theatreSite.steps`。修改楼体和场地后应全量导出室外分区，同步更新远景、遮蔽图、碰撞和导航。导出只依赖仓库中的输入，不连接原 MC 服务器。

### 入口高差

[楼前踏步](../tools/bake/authoring/entry-steps.js)使用建筑的局部坐标。面朝建筑时，局部 +Z 从门向外，+X 在观察者右手边。参数 `top` 和 `base` 表示模型中的门槛与梯脚标高，`count` 包含最后一级进入平台的高度变化。`ramps: [-1]` 将侧坡放在左边。游泳馆先上前场，再从前场标高起算门前的踏步和侧坡。

`Kit.guard` 把扶手、矮墙和台阶侧挡的折线写入导航数据，解决水平碰撞切面低于或高于局部栏杆时的漏挡。步行时在相邻踏面的边缘保留微小重叠，落脚点取较高的一面。[入口测试](../tests/entrances.mjs)通过导出后的顶面三角形复核落脚高度。

### 学生小区

先对照[逐院门向表](SURVEY.md#学生小区与楼门朝向)。`layout.js` 中的 `id` 对应测绘轮廓，`number` 是 A 区楼号，`northUnits` 按从西到东记录同一轮廓上的 B 区楼号。门向、门位和院门朝向分别控制。

- `entryNorth` 仅决定单元门朝哪面。A 区屋面、北侧楼梯窗、南侧阳台各自建模。带 `passage` 的单元在首层拆成两片 `groundGeo`，楼上仍用完整轮廓。与之不同，A025、A035 的整段连廊由 `base` 架空。
- `entryOffset` 是主门中心相对单元中心的东西向偏移，向西取负值。四期楼在 [north-courts.js](../tools/bake/authoring/north-courts.js) 另用 `rearOffset` 标出南侧次门。主门和次门之间保留实体首层。改门位时同步检查门牌、铺装、立面开口和步行进路。
- 宿管楼的 `plan.yaw` 从门内朝街确定。[小区围栏](../tools/bake/authoring/enclosure-plan.js)从宿管楼两翼接到山墙或配套房。钢制侧门按关闭建模。第 12、15 小区的 `towerEntries` 从楼房北墙算出前室、横廊与院门的位置，`wings` 提供围栏接点和地图轮廓。

[小区测试](../tests/housing.mjs)按楼号独立核对门向，解码门牌纹理坐标并检查牌面朝向。暂时封住每院唯一入口，从内侧搜索 93 个住宿单元的 103 处门前落脚点，包括 6 处反向通道口、4 处独立次门。初始轮廓和精细碰撞两种状态下都应能走到每一处，同时不能绕到街上。[室外测试](../tests/exterior.mjs)另查 26 道侧坡、穿楼门洞的双向移动、固定车架、车辆和行人双脚的落地高度。位置可用 `?view=b82&mode=walk`、`?view=b25&mode=walk` 和 `?view=b166&mode=walk` 复查。

[地点与室内搜索](../src/content/catalog.ts)接受带前导零的楼号。室内样本有共用的房间和适用范围，按完整小区编号匹配。[浏览器测试](../tests/smoke.mjs)逐一检查 119 个带前导零或满三位的楼号与 18 个小区名。点击楼栋时，建筑信息从同一份轮廓数据读取楼门朝向。

### 围墙和入口

- [校界](../tools/bake/authoring/campus-limit.js)按校门和河岸分段。[院落与场地](../tools/bake/authoring/enclosure-plan.js)的 `barriers` 只包含实际阻挡行人的开放折线。改门位时移动两端，避免跨过门洞自动闭合。地图填色和可选的范围线使用闭合的 `campusOutline`。
- [围栏生成器](../tools/bake/authoring/barriers.js)将围墙、网片和门柱放入常驻的 `land.glb`。同一组折线随 `footprints.json` 加入步行碰撞网格。道闸、短护栏等可能低于 1.37 米的碰撞切面，用 `Kit.gateBlock` 在组件的局部坐标系登记占地。加载 `collision.glb` 后，两类阻挡仍然有效。
- 改动后运行上方室外检查。[出入口测试](../tests/enclosures.mjs)读取导出的双面网片，逐段与平面比对，并在建筑碰撞加载前后模拟双向进出、沿围栏取样和跨栏移动。可用 `?view=east&mode=walk` 复查东操场西北口，用 `?view=b114&mode=walk` 复查第 6 小区。

### 新增或修改室内

1. 先确认楼名、拍摄场景和时间。在 [rooms.json](../src/content/rooms.json) 中登记稳定的场景编号、参考页、图序、可见特征和未确定事项。仅有小区名或房间样本时保留 `place: null`。缺图的空间留空。
2. 修改 [室内生成器](../tools/bake/authoring/interior/)，在其 index.js 注册同名构造器。用 `g.place` 定义视角，`g.block` 标记障碍，分层空间应配置可行走的高度。新增场景需要相应的图片和缩略图。
3. 在项目根目录执行下列命令。只改一个房间时可指定其编号，批量改动可用 `pixi run bake rooms`，全场景使用 `pixi run bake`。

```sh
pixi run bake rooms/theatre
pixi run render rooms/theatre
pixi run catalog
pixi run test
```

GLB 以 Meshopt 无损压缩几何数据流，重复部件使用 EXT_mesh_gpu_instancing，图像在文件内压缩。使用其他编辑器前请确认其支持 EXT_meshopt_compression 及实例扩展。室内文件含透视相机与根节点 extras，记录观察点、边界、障碍、接触阴影、局部灯光、地面采样和可选挑台信息。修改完导出器，请使用浏览器回读验证。不同平台的字体、图像编码和图形驱动可能导致结果存在差异。

## 验证

| 命令 | 检查内容 |
| --- | --- |
| `pixi run check` | TypeScript 和 ESLint |
| `pixi run build` | 校验并生成 dist 静态目录 |
| `pixi run preview` | 从 dist 启动本地预览 |
| `pixi run audit-models` | GLB 文件头、自包含性、Meshopt 解码、相机与实例数量、近远景与建筑轮廓的投影核对、glTF Validator、文件 SHA-256 |
| `pixi run test` | 构建与模型校验。[室外回归测试](../tests/exterior.mjs) 解码 GLB，检查宿管楼、架空通道、跑道净距、车辆和入口通行。再用浏览器逐房、逐机位、逐地点检查，覆盖手机横竖屏、资源加载失败和无 WebGL 图册 |
| `pixi run render` | 从正式构建中的 GLB 生成图册和缩略图。接受 rooms、rooms/pool、stops、stops/heart 或 cover。更新后再次构建以带入最新图片。 |
| `pixi run record` | 完整回归并更新 docs/previews 和 reports/browser.json |
| `pixi run bench` | 重新构建，测量参考刷新间隔、首帧、各场景帧耗时和实际请求体积 |
| `pixi run notices` | 按锁定的运行时依赖更新第三方软件声明 |

使用 `?diagnostics=1` 仅在本地调试时读取 `window.campusDiagnostics.inspect()`，观察渲染分辨率、已加载图层、代理、实例数和帧统计。不会上传遥测数据。浏览器自动化使用模拟触屏，不能代替实体手机长时间测试。

## 发布

站点由 Cloudflare Workers Static Assets 服务。配置只绑定 `campus.shoumc.com`，不启用 workers.dev 和预览地址。站点采用查询参数路由，缺失的模型应返回 404。构建哈希资源可长期缓存，GLB 使用 HTTP 再验证。首页使用 `Cache-Control: no-transform`，避免边缘自动注入与本站内容安全策略冲突的 [Web Analytics 脚本](https://developers.cloudflare.com/web-analytics/faq/)。

在有权限的维护者环境中使用 Wrangler 官方登录，或通过安全的环境变量提供 Cloudflare 凭据。多账号时用 `CLOUDFLARE_ACCOUNT_ID` 指向目标账号。仓库不保存账号标识、令牌、浏览器配置或私钥。

```sh
pixi run deploy-check
pixi run deploy
```

前者仅预检，后者构建并发布到正式域名。推送 GitHub 不会自动触发部署。请在确认目标账号和域名后再执行正式发布。
