# 临港校区建筑点位与比例

由 `pixi run audit-models` 从导航轮廓和发布用 GLB 生成。详见[核对方法与影像时相](../docs/SURVEY.md)。

共 183 条记录，含院落、连廊与临时用房。同一座楼可能分段记录，同一条记录也可能包括多翼。

点建筑名称可在 Esri Wayback 中查看附近的卫星图。定位按模型中心换算，校区影像拍摄于 2025-05-22。较晚的施工和改造可能尚未显示。可用[模型轮廓图层](exterior.geojson)与自己的 WGS84 底图对照。

中心与长宽取平面轮廓的最小面积外接矩形，单位为米。X 向东，Z 向南。长轴自正北顺时针计至 180° 以内。顶高取建模参数，不含另建的附属设备。

近景、远景列表示相应 GLB 在轮廓内的投影覆盖率。取 0.25 米格网中心，忽略最高点低于 2.8 米的三角形。相邻屋顶可能重叠，百分比仅供检查漏模和错位，不能衡量实地定位精度。

| 编号 | 建筑或分段 | 中心 X | 中心 Z | 长 × 宽 | 长宽比 | 长轴 | 顶高 | 近景 | 远景 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | [西看台 · 第六教学楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89611%2C30.88405%2C19&mode=explore&active=12718) | 383.6 | 194.5 | 130.0 × 42.0 | 3.09 | 0.0° | 21.0 | 100.00% | 99.84% |
| 1 | [东看台](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89757%2C30.88405%2C19&mode=explore&active=12718) | 522.8 | 194.5 | 82.0 × 18.6 | 4.40 | 0.0° | 13.3 | 100.00% | 100.00% |
| 2 | [快递中心](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89291%2C30.87968%2C19&mode=explore&active=12718) | 77.1 | 679.0 | 20.8 × 20.6 | 1.01 | 0.5° | 5.2 | 100.00% | 100.00% |
| 3 | [四号门](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89398%2C30.88043%2C19&mode=explore&active=12718) | 179.6 | 595.9 | 8.8 × 5.1 | 1.73 | 0.0° | 4.5 | 100.00% | 100.00% |
| 4 | [第三餐厅](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89191%2C30.88935%2C19&mode=explore&active=12718) | -17.7 | -393.2 | 67.9 × 64.1 | 1.06 | 90.6° | 16.8 | 100.00% | 100.00% |
| 5 | [苏友楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89205%2C30.88430%2C19&mode=explore&active=12718) | -4.9 | 166.7 | 46.1 × 20.9 | 2.20 | 91.3° | 20.1 | 100.00% | 100.00% |
| 6 | [学生活动中心](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89530%2C30.88315%2C19&mode=explore&active=12718) | 306.4 | 293.5 | 112.2 × 76.9 | 1.46 | 132.8° | 19.4 | 100.00% | 99.99% |
| 7 | [第13小区 · B5、B4](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89013%2C30.88868%2C19&mode=explore&active=12718) | -188.4 | -319.4 | 54.6 × 14.4 | 3.79 | 90.0° | 23.6 | 100.00% | 100.00% |
| 8 | [第14小区 · B10、B9](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88941%2C30.88869%2C19&mode=explore&active=12718) | -257.7 | -320.1 | 55.1 × 16.4 | 3.37 | 90.6° | 23.6 | 100.00% | 100.00% |
| 9 | [第13小区 · B6 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89031%2C30.88884%2C19&mode=explore&active=12718) | -171.3 | -336.8 | 22.8 × 15.2 | 1.51 | 90.0° | 4.2 | 100.00% | 100.00% |
| 10 | [第13小区 · B8、B7](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89014%2C30.88902%2C19&mode=explore&active=12718) | -187.8 | -357.3 | 56.0 × 14.8 | 3.78 | 90.2° | 23.6 | 100.00% | 100.00% |
| 11 | [第14小区 · B13、B12](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88941%2C30.88904%2C19&mode=explore&active=12718) | -256.9 | -359.3 | 52.8 × 12.8 | 4.13 | 90.2° | 43.0 | 100.00% | 100.00% |
| 12 | [教学楼连廊 · 架空连廊](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89394%2C30.88491%2C19&mode=explore&active=12718) | 176.1 | 98.3 | 66.9 × 15.5 | 4.31 | 162.5° | 6.4 | 100.00% | 100.00% |
| 13 | [第二教学楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89349%2C30.88515%2C19&mode=explore&active=12718) | 133.1 | 71.8 | 104.8 × 48.9 | 2.14 | 58.6° | 18.8 | 99.91% | 99.87% |
| 14 | [第一教学楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89386%2C30.88445%2C19&mode=explore&active=12718) | 168.4 | 150.0 | 165.5 × 64.2 | 2.58 | 85.2° | 18.8 | 100.00% | 100.00% |
| 15 | [公共实验室](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89160%2C30.88366%2C19&mode=explore&active=12718) | -48.1 | 237.5 | 154.6 × 74.6 | 2.07 | 89.8° | 20.4 | 100.00% | 100.00% |
| 16 | [第二餐厅](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89124%2C30.88263%2C19&mode=explore&active=12718) | -81.9 | 351.8 | 86.6 × 65.4 | 1.32 | 90.1° | 16.8 | 100.00% | 99.94% |
| 17 | [第一餐厅](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89338%2C30.88262%2C19&mode=explore&active=12718) | 122.1 | 352.9 | 92.2 × 71.0 | 1.30 | 88.0° | 16.8 | 100.00% | 99.99% |
| 18 | [图文信息中心](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89200%2C30.88577%2C19&mode=explore&active=12718) | -9.9 | 3.7 | 112.0 × 110.4 | 1.01 | 132.7° | 60.0 | 100.00% | 100.00% |
| 19 | [第四教学楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89488%2C30.88633%2C19&mode=explore&active=12718) | 265.5 | -59.3 | 80.6 × 79.3 | 1.02 | 40.1° | 23.6 | 100.00% | 100.00% |
| 20 | [食品学院北楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89145%2C30.88797%2C19&mode=explore&active=12718) | -62.5 | -241.0 | 63.1 × 39.0 | 1.62 | 90.0° | 22.8 | 100.00% | 99.99% |
| 21 | [水产动物营养与环境研究中心](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88831%2C30.88488%2C19&mode=explore&active=12718) | -362.7 | 102.1 | 41.0 × 37.4 | 1.10 | 90.0° | 10.6 | 100.00% | 99.41% |
| 22 | [体育馆](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89840%2C30.88517%2C19&mode=explore&active=12718) | 602.9 | 69.5 | 95.2 × 78.2 | 1.22 | 45.0° | 19.9 | 99.85% | 99.80% |
| 23 | [第三教学楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89425%2C30.88580%2C19&mode=explore&active=12718) | 205.7 | 0.5 | 80.6 × 79.3 | 1.02 | 49.9° | 23.6 | 100.00% | 99.97% |
| 24 | [第15小区 · B14](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89095%2C30.88977%2C19&mode=explore&active=12718) | -110.3 | -439.7 | 70.7 × 15.0 | 4.70 | 90.3° | 41.5 | 100.00% | 100.00% |
| 25 | [第12小区 · B3、B2](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89038%2C30.88939%2C19&mode=explore&active=12718) | -164.1 | -398.0 | 48.5 × 15.0 | 3.24 | 90.6° | 43.0 | 100.00% | 100.00% |
| 26 | [研究生交流与培训中心](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89101%2C30.88937%2C19&mode=explore&active=12718) | -104.3 | -396.0 | 43.9 × 15.4 | 2.85 | 91.3° | 25.1 | 100.00% | 100.00% |
| 27 | [海洋科技楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89269%2C30.88977%2C19&mode=explore&active=12718) | 56.2 | -440.3 | 69.7 × 63.2 | 1.10 | 72.0° | 43.0 | 100.00% | 100.00% |
| 28 | [行政楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89543%2C30.88931%2C19&mode=explore&active=12718) | 318.6 | -389.7 | 67.9 × 62.2 | 1.09 | 45.0° | 35.8 | 100.00% | 99.98% |
| 29 | [爱恩学院 · 第五教学楼 · 信息学院](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89373%2C30.88850%2C19&mode=explore&active=12718) | 155.5 | -299.2 | 163.4 × 77.7 | 2.10 | 94.0° | 29.5 | 100.00% | 99.96% |
| 30 | [游泳馆](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89784%2C30.88567%2C19&mode=explore&active=12718) | 549.1 | 14.4 | 70.4 × 34.7 | 2.03 | 45.0° | 18.7 | 100.00% | 100.00% |
| 31 | [学术文化中心](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89564%2C30.88698%2C19&mode=explore&active=12718) | 338.5 | -130.4 | 66.2 × 65.9 | 1.00 | 135.4° | 22.2 | 100.00% | 99.95% |
| 32 | [食品学院](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89118%2C30.88770%2C19&mode=explore&active=12718) | -87.9 | -210.4 | 52.6 × 28.0 | 1.88 | 90.0° | 22.8 | 100.00% | 99.99% |
| 33 | [水产与生命学院 A 楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89041%2C30.88765%2C19&mode=explore&active=12718) | -161.5 | -205.4 | 69.2 × 19.1 | 3.63 | 90.0° | 22.8 | 100.00% | 100.00% |
| 34 | [水产与生命学院 B 楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89007%2C30.88711%2C19&mode=explore&active=12718) | -194.3 | -145.8 | 65.0 × 64.6 | 1.01 | 0.0° | 23.4 | 100.00% | 100.00% |
| 35 | [食品学院 B 楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89117%2C30.88708%2C19&mode=explore&active=12718) | -88.7 | -141.7 | 58.4 × 58.0 | 1.01 | 90.0° | 23.1 | 100.00% | 100.00% |
| 36 | [海洋生物资源与管理学院](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89211%2C30.88708%2C19&mode=explore&active=12718) | 1.0 | -141.5 | 57.2 × 56.7 | 1.01 | 0.0° | 22.8 | 100.00% | 99.99% |
| 37 | [科教实训基地](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88769%2C30.88429%2C19&mode=explore&active=12718) | -421.9 | 167.2 | 59.2 × 55.4 | 1.07 | 135.0° | 14.7 | 100.00% | 100.00% |
| 38 | [科研与实训](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88707%2C30.88353%2C19&mode=explore&active=12718) | -480.9 | 251.7 | 44.2 × 41.3 | 1.07 | 45.0° | 8.7 | 100.00% | 100.00% |
| 39 | [科研与实训](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88818%2C30.88389%2C19&mode=explore&active=12718) | -375.0 | 211.4 | 47.8 × 24.8 | 1.93 | 45.0° | 14.4 | 100.00% | 100.00% |
| 40 | [科研与实训](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88755%2C30.88335%2C19&mode=explore&active=12718) | -435.2 | 271.8 | 80.9 × 28.2 | 2.87 | 45.0° | 10.9 | 100.00% | 100.00% |
| 41 | [文科大楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89362%2C30.88993%2C19&mode=explore&active=12718) | 145.6 | -458.1 | 66.3 × 61.8 | 1.07 | 0.0° | 36.7 | 100.00% | 100.00% |
| 42 | [工程学院 B 楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89232%2C30.88771%2C19&mode=explore&active=12718) | 20.7 | -211.8 | 81.3 × 40.2 | 2.02 | 60.5° | 25.8 | 100.00% | 100.00% |
| 43 | [工程学院 A 楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89208%2C30.88814%2C19&mode=explore&active=12718) | -1.6 | -259.1 | 44.9 × 16.1 | 2.79 | 44.5° | 22.8 | 100.00% | 100.00% |
| 44 | [中国邮政](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89251%2C30.87974%2C19&mode=explore&active=12718) | 39.0 | 671.8 | 21.7 × 12.3 | 1.76 | 90.0° | 4.9 | 100.00% | 100.00% |
| 45 | [水生生物科研楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89247%2C30.89047%2C19&mode=explore&active=12718) | 35.2 | -517.2 | 86.2 × 39.4 | 2.19 | 72.0° | 35.1 | 100.00% | 100.00% |
| 46 | [第17小区 · B15](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88871%2C30.88858%2C19&mode=explore&active=12718) | -324.1 | -308.6 | 42.0 × 18.0 | 2.33 | 90.0° | 42.6 | 100.00% | 100.00% |
| 47 | [第18小区 · B16](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88898%2C30.88814%2C19&mode=explore&active=12718) | -298.7 | -259.9 | 42.0 × 18.0 | 2.33 | 90.0° | 42.6 | 100.00% | 100.00% |
| 48 | [第17小区 · B18](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88973%2C30.88828%2C19&mode=explore&active=12718) | -226.2 | -275.4 | 42.0 × 18.0 | 2.33 | 90.0° | 42.6 | 100.00% | 100.00% |
| 49 | [第18小区 · B17](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88924%2C30.88771%2C19&mode=explore&active=12718) | -273.6 | -211.5 | 42.0 × 18.0 | 2.33 | 90.0° | 42.6 | 100.00% | 100.00% |
| 50 | [信息工程大楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88879%2C30.88371%2C19&mode=explore&active=12718) | -316.4 | 231.7 | 98.4 × 54.7 | 1.80 | 45.0° | 42.4 | 100.00% | 100.00% |
| 51 | [共享区](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89437%2C30.88113%2C19&mode=explore&active=12718) | 216.7 | 518.0 | 100.8 × 40.4 | 2.49 | 33.5° | 14.3 | 100.00% | 100.00% |
| 52 | [共享区](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89517%2C30.88174%2C19&mode=explore&active=12718) | 293.6 | 449.8 | 69.4 × 25.7 | 2.70 | 46.1° | 14.3 | 100.00% | 100.00% |
| 53 | [共享区](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89578%2C30.88224%2C19&mode=explore&active=12718) | 351.4 | 394.4 | 68.3 × 26.5 | 2.58 | 45.9° | 14.3 | 100.00% | 100.00% |
| 54 | [共享区](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89628%2C30.88268%2C19&mode=explore&active=12718) | 399.9 | 346.4 | 57.4 × 25.0 | 2.30 | 46.2° | 14.4 | 100.00% | 99.99% |
| 55 | [科研与实训](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88867%2C30.88423%2C19&mode=explore&active=12718) | -328.0 | 174.3 | 20.3 × 16.1 | 1.27 | 135.0° | 6.9 | 100.00% | 100.00% |
| 56 | [水产实验楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88895%2C30.88539%2C19&mode=explore&active=12718) | -301.4 | 45.1 | 74.4 × 57.6 | 1.29 | 0.0° | 19.0 | 100.00% | 100.00% |
| 57 | [第16小区 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89041%2C30.88160%2C19&mode=explore&active=12718) | -161.3 | 465.9 | 24.1 × 12.7 | 1.90 | 0.0° | 4.2 | 100.00% | 100.00% |
| 58 | [第16小区](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89015%2C30.88138%2C19&mode=explore&active=12718) | -186.9 | 489.7 | 54.3 × 16.6 | 3.27 | 91.3° | 39.8 | 100.00% | 100.00% |
| 59 | [第16小区](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89015%2C30.88179%2C19&mode=explore&active=12718) | -186.2 | 444.2 | 59.7 × 16.0 | 3.74 | 90.5° | 39.8 | 100.00% | 100.00% |
| 60 | [第3小区 · A18 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89476%2C30.88258%2C19&mode=explore&active=12718) | 254.4 | 357.0 | 16.9 × 11.6 | 1.46 | 90.0° | 4.2 | 100.00% | 100.00% |
| 61 | [第3小区 · A19 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89418%2C30.88258%2C19&mode=explore&active=12718) | 199.2 | 357.5 | 23.6 × 13.8 | 1.71 | 90.0° | 4.6 | 100.00% | 100.00% |
| 62 | [第3小区 · A15](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89473%2C30.88240%2C19&mode=explore&active=12718) | 251.1 | 377.3 | 24.0 × 14.2 | 1.69 | 90.0° | 22.2 | 99.96% | 99.96% |
| 63 | [第3小区 · A16](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89446%2C30.88240%2C19&mode=explore&active=12718) | 225.7 | 377.3 | 26.8 × 14.2 | 1.89 | 90.0° | 22.2 | 100.00% | 100.00% |
| 64 | [第3小区 · A17](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89419%2C30.88240%2C19&mode=explore&active=12718) | 200.2 | 377.3 | 24.2 × 14.2 | 1.71 | 90.0° | 22.2 | 100.00% | 100.00% |
| 65 | [第3小区 · A20](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89473%2C30.88273%2C19&mode=explore&active=12718) | 251.4 | 340.4 | 24.5 × 13.8 | 1.78 | 90.5° | 22.2 | 100.00% | 100.00% |
| 66 | [第3小区 · A21](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89446%2C30.88273%2C19&mode=explore&active=12718) | 225.6 | 340.1 | 27.2 × 13.8 | 1.97 | 90.5° | 22.2 | 99.78% | 99.77% |
| 67 | [第3小区 · A22](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89419%2C30.88273%2C19&mode=explore&active=12718) | 200.3 | 339.9 | 23.5 × 13.8 | 1.70 | 90.5° | 22.2 | 99.75% | 99.73% |
| 68 | [第1小区 · A3 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89554%2C30.88256%2C19&mode=explore&active=12718) | 329.3 | 359.6 | 15.6 × 11.2 | 1.40 | 90.0° | 4.2 | 100.00% | 100.00% |
| 69 | [第1小区 · A4 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89510%2C30.88257%2C19&mode=explore&active=12718) | 287.0 | 358.3 | 23.2 × 14.3 | 1.62 | 90.0° | 4.6 | 100.00% | 100.00% |
| 70 | [第1小区 · A2](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89510%2C30.88240%2C19&mode=explore&active=12718) | 287.1 | 377.1 | 23.5 × 13.4 | 1.75 | 90.5° | 22.2 | 99.46% | 99.44% |
| 71 | [第1小区 · A1](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89536%2C30.88240%2C19&mode=explore&active=12718) | 311.7 | 377.4 | 25.8 × 13.4 | 1.92 | 90.6° | 22.2 | 99.71% | 99.71% |
| 72 | [第1小区 · A5](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89566%2C30.88273%2C19&mode=explore&active=12718) | 340.5 | 340.1 | 28.0 × 13.7 | 2.05 | 90.5° | 22.2 | 100.00% | 100.00% |
| 73 | [第1小区 · A6](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89537%2C30.88273%2C19&mode=explore&active=12718) | 313.1 | 339.9 | 26.8 × 13.7 | 1.96 | 90.5° | 22.2 | 100.00% | 100.00% |
| 74 | [第1小区 · A7](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89511%2C30.88274%2C19&mode=explore&active=12718) | 287.7 | 339.6 | 24.1 × 13.7 | 1.77 | 90.5° | 22.2 | 100.00% | 100.00% |
| 75 | [第2小区 · A10 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89475%2C30.88188%2C19&mode=explore&active=12718) | 253.7 | 434.9 | 15.6 × 11.2 | 1.40 | 90.0° | 4.2 | 100.00% | 100.00% |
| 76 | [第2小区 · A11 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89431%2C30.88189%2C19&mode=explore&active=12718) | 211.5 | 433.6 | 23.2 × 14.3 | 1.62 | 90.0° | 4.6 | 100.00% | 100.00% |
| 77 | [第2小区 · A12](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89487%2C30.88205%2C19&mode=explore&active=12718) | 265.0 | 415.4 | 28.0 × 13.7 | 2.05 | 90.5° | 22.2 | 100.00% | 100.00% |
| 78 | [第2小区 · A13](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89458%2C30.88206%2C19&mode=explore&active=12718) | 237.6 | 415.1 | 26.8 × 13.7 | 1.96 | 90.5° | 22.2 | 100.00% | 100.00% |
| 79 | [第2小区 · A14](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89432%2C30.88206%2C19&mode=explore&active=12718) | 212.1 | 414.9 | 24.1 × 13.7 | 1.77 | 90.5° | 22.2 | 100.00% | 100.00% |
| 80 | [第2小区 · A8](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89457%2C30.88172%2C19&mode=explore&active=12718) | 236.2 | 452.6 | 25.8 × 13.4 | 1.92 | 90.6° | 22.2 | 99.66% | 99.66% |
| 81 | [第2小区 · A9](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89431%2C30.88172%2C19&mode=explore&active=12718) | 211.6 | 452.4 | 23.5 × 13.4 | 1.75 | 90.5° | 22.2 | 99.44% | 99.44% |
| 82 | [第8小区 · A64](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89248%2C30.88170%2C19&mode=explore&active=12718) | 36.0 | 454.6 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 100.00% | 100.00% |
| 83 | [第8小区 · A66](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89194%2C30.88170%2C19&mode=explore&active=12718) | -14.9 | 454.6 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 100.00% | 100.00% |
| 84 | [第8小区 · A65](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89221%2C30.88170%2C19&mode=explore&active=12718) | 10.3 | 454.6 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 100.00% | 100.00% |
| 85 | [第8小区 · A67 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89248%2C30.88188%2C19&mode=explore&active=12718) | 36.3 | 434.7 | 24.0 × 14.3 | 1.68 | 90.0° | 4.6 | 100.00% | 100.00% |
| 86 | [第8小区 · A68 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89191%2C30.88189%2C19&mode=explore&active=12718) | -18.6 | 433.8 | 17.6 × 10.9 | 1.61 | 90.0° | 4.2 | 100.00% | 100.00% |
| 87 | [第8小区 · A69](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89248%2C30.88204%2C19&mode=explore&active=12718) | 36.5 | 416.9 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 99.74% | 99.72% |
| 88 | [第8小区 · A70](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89221%2C30.88204%2C19&mode=explore&active=12718) | 10.9 | 416.9 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 99.54% | 99.51% |
| 89 | [第8小区 · A71](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89195%2C30.88204%2C19&mode=explore&active=12718) | -14.4 | 416.9 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 99.73% | 99.71% |
| 90 | [第11小区 · A93](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89147%2C30.88170%2C19&mode=explore&active=12718) | -60.1 | 454.1 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 100.00% | 100.00% |
| 91 | [第11小区 · A94](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89120%2C30.88170%2C19&mode=explore&active=12718) | -85.8 | 454.1 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 100.00% | 100.00% |
| 92 | [第11小区 · A95](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89094%2C30.88170%2C19&mode=explore&active=12718) | -111.0 | 454.1 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 99.87% | 99.96% |
| 93 | [第11小区 · A97 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89094%2C30.88189%2C19&mode=explore&active=12718) | -110.9 | 433.9 | 24.0 × 14.3 | 1.68 | 90.0° | 4.6 | 100.00% | 100.00% |
| 94 | [第11小区 · A96 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89151%2C30.88189%2C19&mode=explore&active=12718) | -56.0 | 433.0 | 17.6 × 10.9 | 1.61 | 90.0° | 4.2 | 100.00% | 100.00% |
| 95 | [第11小区 · A98](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89148%2C30.88204%2C19&mode=explore&active=12718) | -59.6 | 416.4 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 100.00% | 100.00% |
| 96 | [第11小区 · A99](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89121%2C30.88204%2C19&mode=explore&active=12718) | -85.3 | 416.4 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 100.00% | 100.00% |
| 97 | [第11小区 · A100](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89094%2C30.88204%2C19&mode=explore&active=12718) | -110.5 | 416.4 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 99.56% | 99.62% |
| 98 | [第7小区 · A59 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89247%2C30.88119%2C19&mode=explore&active=12718) | 35.8 | 510.7 | 24.0 × 14.3 | 1.68 | 90.0° | 4.6 | 100.00% | 100.00% |
| 99 | [第7小区 · A60 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89190%2C30.88120%2C19&mode=explore&active=12718) | -19.1 | 509.8 | 17.6 × 10.9 | 1.61 | 90.0° | 4.2 | 100.00% | 100.00% |
| 100 | [第7小区 · A61](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89248%2C30.88135%2C19&mode=explore&active=12718) | 36.1 | 492.9 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 100.00% | 100.00% |
| 101 | [第7小区 · A62](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89221%2C30.88135%2C19&mode=explore&active=12718) | 10.4 | 492.9 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 100.00% | 100.00% |
| 102 | [第7小区 · A63](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89195%2C30.88135%2C19&mode=explore&active=12718) | -14.8 | 492.9 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 100.00% | 100.00% |
| 103 | [第7小区 · A56](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89247%2C30.88102%2C19&mode=explore&active=12718) | 35.6 | 530.5 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 99.13% | 99.07% |
| 104 | [第7小区 · A57](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89220%2C30.88102%2C19&mode=explore&active=12718) | 9.9 | 530.5 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 98.91% | 98.87% |
| 105 | [第7小区 · A58](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89194%2C30.88102%2C19&mode=explore&active=12718) | -15.3 | 530.5 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 99.11% | 99.07% |
| 106 | [第10小区 · A88 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89151%2C30.88121%2C19&mode=explore&active=12718) | -56.4 | 508.6 | 17.6 × 10.9 | 1.61 | 90.0° | 4.2 | 100.00% | 100.00% |
| 107 | [第10小区 · A89 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89094%2C30.88120%2C19&mode=explore&active=12718) | -111.3 | 509.5 | 24.0 × 14.3 | 1.68 | 90.0° | 4.6 | 100.00% | 100.00% |
| 108 | [第10小区 · A90](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89147%2C30.88136%2C19&mode=explore&active=12718) | -60.0 | 492.0 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 99.40% | 99.08% |
| 109 | [第10小区 · A91](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89120%2C30.88136%2C19&mode=explore&active=12718) | -85.6 | 492.0 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 99.36% | 98.87% |
| 110 | [第10小区 · A92](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89094%2C30.88136%2C19&mode=explore&active=12718) | -110.9 | 492.0 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 99.38% | 99.09% |
| 111 | [第10小区 · A85](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89147%2C30.88102%2C19&mode=explore&active=12718) | -60.5 | 529.7 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 100.00% | 100.00% |
| 112 | [第10小区 · A86](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89120%2C30.88102%2C19&mode=explore&active=12718) | -86.2 | 529.7 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 100.00% | 100.00% |
| 113 | [第10小区 · A87](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89094%2C30.88102%2C19&mode=explore&active=12718) | -111.4 | 529.7 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 100.00% | 100.00% |
| 114 | [第6小区 · A51 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89248%2C30.88052%2C19&mode=explore&active=12718) | 36.1 | 585.2 | 24.0 × 14.3 | 1.68 | 90.0° | 4.6 | 100.00% | 100.00% |
| 115 | [第6小区 · A52 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89190%2C30.88052%2C19&mode=explore&active=12718) | -19.3 | 585.2 | 17.6 × 10.9 | 1.61 | 90.0° | 4.2 | 100.00% | 100.00% |
| 116 | [第6小区 · A47 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89186%2C30.88019%2C19&mode=explore&active=12718) | -22.9 | 621.9 | 10.9 × 9.5 | 1.15 | 0.0° | 4.2 | 100.00% | 100.00% |
| 117 | [第6小区 · A46 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89251%2C30.88018%2C19&mode=explore&active=12718) | 39.0 | 622.6 | 14.2 × 14.0 | 1.01 | 90.0° | 4.2 | 100.00% | 100.00% |
| 118 | [第6小区 · A43](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89247%2C30.88000%2C19&mode=explore&active=12718) | 35.3 | 643.4 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 100.00% | 99.68% |
| 119 | [第6小区 · A44](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89220%2C30.88000%2C19&mode=explore&active=12718) | 9.6 | 643.4 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 100.00% | 100.00% |
| 120 | [第6小区 · A45](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89194%2C30.88000%2C19&mode=explore&active=12718) | -15.6 | 643.4 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 100.00% | 100.00% |
| 121 | [第6小区 · A55](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89194%2C30.88068%2C19&mode=explore&active=12718) | -15.3 | 567.6 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 100.00% | 100.00% |
| 122 | [第6小区 · A54](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89220%2C30.88068%2C19&mode=explore&active=12718) | 9.9 | 567.6 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 100.00% | 100.00% |
| 123 | [第6小区 · A53](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89247%2C30.88068%2C19&mode=explore&active=12718) | 35.6 | 567.6 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 100.00% | 100.00% |
| 124 | [第6小区 · A48](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89247%2C30.88034%2C19&mode=explore&active=12718) | 35.4 | 605.4 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 99.96% | 100.00% |
| 125 | [第6小区 · A49](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89220%2C30.88034%2C19&mode=explore&active=12718) | 9.8 | 605.4 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 100.00% | 100.00% |
| 126 | [第6小区 · A50](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89194%2C30.88034%2C19&mode=explore&active=12718) | -15.5 | 605.4 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 100.00% | 100.00% |
| 127 | [第9小区 · A80 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89151%2C30.88052%2C19&mode=explore&active=12718) | -56.0 | 585.0 | 17.6 × 10.9 | 1.61 | 90.0° | 4.2 | 100.00% | 100.00% |
| 128 | [第9小区 · A81 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89093%2C30.88052%2C19&mode=explore&active=12718) | -111.4 | 585.1 | 24.0 × 14.3 | 1.68 | 90.0° | 4.6 | 100.00% | 100.00% |
| 129 | [第9小区 · A75 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89155%2C30.88019%2C19&mode=explore&active=12718) | -52.5 | 621.8 | 10.9 × 9.5 | 1.15 | 0.0° | 4.2 | 100.00% | 100.00% |
| 130 | [第9小区 · A76 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89090%2C30.88019%2C19&mode=explore&active=12718) | -114.4 | 622.5 | 14.2 × 14.0 | 1.01 | 90.0° | 4.2 | 100.00% | 100.00% |
| 131 | [第9小区 · A82](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89148%2C30.88069%2C19&mode=explore&active=12718) | -59.7 | 567.1 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 99.58% | 98.97% |
| 132 | [第9小区 · A83](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89121%2C30.88069%2C19&mode=explore&active=12718) | -85.4 | 567.1 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 100.00% | 100.00% |
| 133 | [第9小区 · A84](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89094%2C30.88069%2C19&mode=explore&active=12718) | -110.6 | 567.1 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 100.00% | 100.00% |
| 134 | [第9小区 · A77](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89147%2C30.88034%2C19&mode=explore&active=12718) | -59.8 | 604.8 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 100.00% | 100.00% |
| 135 | [第9小区 · A78](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89121%2C30.88034%2C19&mode=explore&active=12718) | -85.5 | 604.8 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 100.00% | 100.00% |
| 136 | [第9小区 · A79](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89094%2C30.88034%2C19&mode=explore&active=12718) | -110.7 | 604.8 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 99.52% | 99.62% |
| 137 | [第9小区 · A72](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89147%2C30.88000%2C19&mode=explore&active=12718) | -60.0 | 642.9 | 24.2 × 12.9 | 1.88 | 90.0° | 22.2 | 100.00% | 100.00% |
| 138 | [第9小区 · A73](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89120%2C30.88000%2C19&mode=explore&active=12718) | -85.6 | 642.9 | 27.2 × 12.9 | 2.11 | 90.0° | 22.2 | 100.00% | 100.00% |
| 139 | [第9小区 · A74](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89094%2C30.88000%2C19&mode=explore&active=12718) | -110.9 | 642.9 | 23.3 × 12.9 | 1.81 | 90.0° | 22.2 | 100.00% | 100.00% |
| 140 | [第4小区 · A25 · 架空连廊](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89344%2C30.88068%2C19&mode=explore&active=12718) | 128.3 | 567.4 | 20.2 × 11.9 | 1.69 | 90.0° | 7.4 | 100.00% | 100.00% |
| 141 | [第5小区 · A35 · 架空连廊](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89344%2C30.88137%2C19&mode=explore&active=12718) | 128.5 | 490.8 | 20.2 × 11.9 | 1.69 | 90.0° | 7.4 | 100.00% | 100.00% |
| 142 | [第4小区 · A23](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89392%2C30.88067%2C19&mode=explore&active=12718) | 174.4 | 568.5 | 23.9 × 15.3 | 1.56 | 90.5° | 22.2 | 99.74% | 99.72% |
| 143 | [第4小区 · A24](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89367%2C30.88067%2C19&mode=explore&active=12718) | 150.1 | 568.3 | 24.7 × 15.3 | 1.62 | 90.5° | 22.2 | 99.88% | 99.88% |
| 144 | [第4小区 · A29](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89392%2C30.88100%2C19&mode=explore&active=12718) | 174.4 | 532.3 | 23.7 × 14.3 | 1.66 | 90.8° | 22.2 | 99.72% | 99.71% |
| 145 | [第4小区 · A30](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89367%2C30.88100%2C19&mode=explore&active=12718) | 149.7 | 532.0 | 25.7 × 14.3 | 1.80 | 90.8° | 22.2 | 100.00% | 100.00% |
| 146 | [第4小区 · A28 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89344%2C30.88084%2C19&mode=explore&active=12718) | 128.3 | 549.7 | 22.7 × 13.9 | 1.64 | 90.0° | 4.6 | 100.00% | 100.00% |
| 147 | [第4小区 · A31](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89323%2C30.88101%2C19&mode=explore&active=12718) | 108.2 | 531.0 | 25.4 × 15.1 | 1.68 | 89.8° | 22.2 | 99.92% | 99.92% |
| 148 | [第4小区 · A32](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89297%2C30.88101%2C19&mode=explore&active=12718) | 83.7 | 531.1 | 23.8 × 15.1 | 1.57 | 89.8° | 22.2 | 99.78% | 99.76% |
| 149 | [第4小区 · A26](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89321%2C30.88067%2C19&mode=explore&active=12718) | 106.6 | 568.3 | 23.5 × 13.4 | 1.76 | 90.3° | 22.2 | 99.72% | 100.00% |
| 150 | [第4小区 · A27](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89297%2C30.88068%2C19&mode=explore&active=12718) | 82.9 | 568.1 | 23.8 × 13.4 | 1.78 | 90.3° | 22.2 | 99.72% | 99.74% |
| 151 | [第5小区 · A33](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89393%2C30.88136%2C19&mode=explore&active=12718) | 174.6 | 492.3 | 23.9 × 15.3 | 1.57 | 90.5° | 22.2 | 99.69% | 99.69% |
| 152 | [第5小区 · A39](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89393%2C30.88169%2C19&mode=explore&active=12718) | 174.6 | 456.1 | 23.7 × 14.3 | 1.66 | 90.8° | 22.2 | 99.72% | 99.72% |
| 153 | [第5小区 · A40](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89367%2C30.88169%2C19&mode=explore&active=12718) | 149.9 | 455.8 | 25.7 × 14.3 | 1.80 | 90.8° | 22.2 | 100.00% | 100.00% |
| 154 | [第5小区 · A41](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89323%2C30.88170%2C19&mode=explore&active=12718) | 108.5 | 454.8 | 25.4 × 15.1 | 1.68 | 89.8° | 22.2 | 99.77% | 99.76% |
| 155 | [第5小区 · A42](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89298%2C30.88170%2C19&mode=explore&active=12718) | 83.9 | 454.9 | 23.8 × 15.1 | 1.57 | 89.8° | 22.2 | 99.48% | 99.76% |
| 156 | [第5小区 · A34](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89367%2C30.88136%2C19&mode=explore&active=12718) | 150.4 | 492.1 | 24.7 × 15.3 | 1.62 | 90.5° | 22.2 | 100.00% | 100.00% |
| 157 | [第5小区 · A36](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89322%2C30.88136%2C19&mode=explore&active=12718) | 106.8 | 492.0 | 23.5 × 13.4 | 1.76 | 90.3° | 22.2 | 99.70% | 99.68% |
| 158 | [第5小区 · A37](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89297%2C30.88136%2C19&mode=explore&active=12718) | 83.2 | 491.9 | 23.8 × 13.4 | 1.78 | 90.3° | 22.2 | 99.74% | 99.72% |
| 159 | [第5小区 · A38 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89344%2C30.88153%2C19&mode=explore&active=12718) | 128.5 | 473.4 | 22.7 × 13.9 | 1.64 | 90.0° | 4.6 | 100.00% | 100.00% |
| 160 | [风雨操场](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89331%2C30.88010%2C19&mode=explore&active=12718) | 115.7 | 632.0 | 98.5 × 70.9 | 1.39 | 90.2° | 17.3 | 100.00% | 100.00% |
| 161 | [35 kV 站](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89140%2C30.89013%2C19&mode=explore&active=12718) | -67.1 | -479.9 | 53.1 × 18.6 | 2.86 | 90.0° | 9.5 | 100.00% | 100.00% |
| 162 | [交通服务部](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88796%2C30.88803%2C19&mode=explore&active=12718) | -396.2 | -247.5 | 58.3 × 51.3 | 1.14 | 135.0° | 6.6 | 100.00% | 100.00% |
| 163 | [气象观测用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88974%2C30.88435%2C19&mode=explore&active=12718) | -225.8 | 161.2 | 20.8 × 12.3 | 1.69 | 0.0° | 6.3 | 100.00% | 100.00% |
| 164 | [龙舟码头 · 龙舟棚](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88901%2C30.88148%2C19&mode=explore&active=12718) | -295.9 | 478.7 | 32.3 × 24.9 | 1.30 | 28.0° | 9.0 | 100.00% | 99.97% |
| 166 | [第18小区 · B20 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88962%2C30.88800%2C19&mode=explore&active=12718) | -237.2 | -243.8 | 11.3 × 10.8 | 1.05 | 38.0° | 5.1 | 100.00% | 100.00% |
| 169 | [南园设备间](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89001%2C30.87921%2C19&mode=explore&active=12718) | -199.9 | 730.5 | 5.0 × 3.4 | 1.45 | 45.7° | 3.5 | 100.00% | 100.00% |
| 170 | [生活服务](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89030%2C30.88973%2C19&mode=explore&active=12718) | -171.8 | -435.9 | 26.4 × 15.9 | 1.66 | 0.0° | 4.4 | 100.00% | 100.00% |
| 171 | [第14小区 · B11 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88957%2C30.88886%2C19&mode=explore&active=12718) | -242.1 | -339.2 | 22.2 × 13.8 | 1.61 | 90.0° | 4.2 | 100.00% | 100.00% |
| 172 | [西体育场泳池配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88853%2C30.88283%2C19&mode=explore&active=12718) | -341.1 | 329.6 | 32.0 × 9.8 | 3.27 | 90.0° | 5.9 | 100.00% | 100.00% |
| 173 | [公共实验室 · 架空连廊](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89159%2C30.88341%2C19&mode=explore&active=12718) | -49.0 | 265.0 | 19.0 × 17.0 | 1.12 | 0.0° | 13.8 | 100.00% | 100.00% |
| 174 | [第17小区 · B19 · 宿管楼](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88935%2C30.88844%2C19&mode=explore&active=12718) | -263.3 | -292.4 | 11.8 × 10.4 | 1.13 | 90.0° | 5.1 | 100.00% | 100.00% |
| 175 | [第17小区 · 配套用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88887%2C30.88882%2C19&mode=explore&active=12718) | -308.4 | -335.1 | 25.6 × 12.3 | 2.09 | 90.0° | 6.3 | 100.00% | 100.00% |
| 176 | [水产与生命学院 A 楼 · 架空连廊](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89029%2C30.88746%2C19&mode=explore&active=12718) | -173.3 | -183.6 | 24.7 × 4.6 | 5.40 | 0.0° | 12.7 | 100.00% | 100.00% |
| 177 | [食品学院 · 架空连廊](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89097%2C30.88746%2C19&mode=explore&active=12718) | -107.7 | -183.6 | 25.9 × 3.5 | 7.33 | 0.0° | 12.7 | 100.00% | 100.00% |
| 178 | [工程学院 A 楼 · 架空连廊](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89233%2C30.88804%2C19&mode=explore&active=12718) | 22.3 | -248.8 | 32.8 × 11.7 | 2.81 | 135.6° | 16.7 | 100.00% | 100.00% |
| 179 | [工程学院 B 楼 · 架空连廊](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89220%2C30.88746%2C19&mode=explore&active=12718) | 9.5 | -183.5 | 27.1 × 4.3 | 6.32 | 0.0° | 12.7 | 100.00% | 100.00% |
| 180 | [剧院东侧临时生活区](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89694%2C30.88705%2C19&mode=explore&active=12718) | 462.8 | -138.3 | 107.7 × 43.4 | 2.48 | 162.0° | 6.5 | 100.00% | 100.00% |
| 181 | [西体育场西侧临时生活区](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88818%2C30.88305%2C19&mode=explore&active=12718) | -374.8 | 304.7 | 92.4 × 46.9 | 1.97 | 77.1° | 6.5 | 100.00% | 100.00% |
| 182 | [西体育场西南侧用房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88863%2C30.88187%2C19&mode=explore&active=12718) | -331.8 | 435.6 | 20.7 × 13.1 | 1.58 | 0.0° | 5.7 | 100.00% | 100.00% |
| 183 | [海洋科技大楼南侧平房](https://livingatlas.arcgis.com/wayback/#mapCenter=121.89315%2C30.88941%2C19&mode=explore&active=12718) | 100.1 | -400.0 | 13.5 × 12.1 | 1.12 | 72.0° | 4.4 | 100.00% | 99.96% |
| 184 | [研究生区快递点](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88996%2C30.88945%2C19&mode=explore&active=12718) | -204.3 | -405.0 | 15.4 × 5.9 | 2.62 | 0.0° | 4.2 | 100.00% | 100.00% |
| 185 | [生活服务](https://livingatlas.arcgis.com/wayback/#mapCenter=121.88992%2C30.88931%2C19&mode=explore&active=12718) | -208.0 | -389.4 | 12.9 × 10.9 | 1.19 | 93.0° | 3.2 | 100.00% | 99.88% |
