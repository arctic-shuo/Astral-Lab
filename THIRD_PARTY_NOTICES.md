# 第三方来源、署名与许可

本页按内容列出使用条件。复用单个文件时，请同时保留适用于该文件的原始声明、署名、来源链接及修改说明。项目中没有任何一份文件可以替代其他权利人的许可。

## Solar System Atlas 及地球与海洋模块

- [上游仓库 sanyanla/planet](https://github.com/sanyanla/planet) · [采用的版本 de4588d4644b00824d241a974d97f3ccad3e5d74](https://github.com/sanyanla/planet/tree/de4588d4644b00824d241a974d97f3ccad3e5d74)
- [太阳系子项目及作者说明](https://github.com/sanyanla/planet/blob/de4588d4644b00824d241a974d97f3ccad3e5d74/integrations/solar-system-atlas/README.md) · [原项目资源记录](https://github.com/sanyanla/planet/blob/de4588d4644b00824d241a974d97f3ccad3e5d74/docs/resources.md)
- 原项目图谱及整合工作致谢氕氘氚（ESSELANO）、Quincy.、sanyan 及其他贡献者。
- Copyright (c) 2026 solar-system-atlas contributors
- [上游 LICENSE](https://github.com/sanyanla/planet/blob/de4588d4644b00824d241a974d97f3ccad3e5d74/LICENSE) · [随本项目分发的 MIT 许可全文，包括版权声明、许可条件和免责声明](licenses/atlas.txt)

星穹改编了 `solar/` 下的部分图谱场景、交互、档案、海洋资料及轨道工具，并在 `comets.js` 与 `universe.js` 中改编了彗星轨道与星场相关实现。改动包括本地资源加载、轨道计算、相机与光照、时间轴与尺度轴联动、天体等比观察和界面整合。详见[改编及资源记录](licenses/credits.txt)。原项目引用的第三方影像、观测资料和引文仍应按相应来源处理。

## 软件和字体

| 组件 | 随附文件 |
| --- | --- |
| React、React DOM、Three.js、satellite.js、Zustand 等库 | [各组件版本、版权与许可全文](licenses/libraries.txt) |
| React Three Fiber | [许可全文](licenses/fiber.txt) |
| Olaf Frohn 的 d3-celestial 星座线和梅西耶数据 | [上游仓库](https://github.com/ofrohn/d3-celestial) · [BSD 条款](licenses/sky.txt) |
| Inter 与 IBM Plex Mono | [Inter](licenses/inter.txt) · [IBM Plex](licenses/plex.txt)，各自遵循所附 SIL Open Font License |

## 数据与星历

| 数据 | 来源、处理与许可 |
| --- | --- |
| HYG v4.0 | David Nash / Astronomy Nexus，[HYG Database](https://github.com/astronexus/HYG-Database)。星表字段经过筛选、坐标转换和重新编码，包含光谱型子集。[hyg.js](hyg.js) 和 [spectra10.js](spectra10.js) 中的改编数据按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。[署名](licenses/credits.txt) · [原许可](licenses/hyg.txt) |
| OpenNGC | Mattia Verga 及贡献者。[ngc9.js](ngc9.js) 中的改编数据经过筛选、去重和 J2000 坐标转换，按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。[贡献者、版本及许可全文](licenses/openngc.txt) |
| Gaia DR3 | ESA Gaia 任务与 DPAC。[完整致谢、文献、筛选条件和查询语句](licenses/gaia9.txt) |
| Local Volume Database | Andrew B. Pace 及贡献者。筛选的近邻星系与星团数据保留原距离文献标识。[上游版本、CC0 及文献](licenses/lvdb.txt) |
| NASA Exoplanet Archive | [致谢、数据表 DOI、参数和查询记录](licenses/exoplanets.txt)。模拟光变与视向速度曲线由教学模型生成。 |
| NASA/JPL DE421 | [星历子集、时间范围、坐标系及参考资料](licenses/ephemeris.txt) |
| 在轨目标 | 经上游项目取得的 [CelesTrak GP 数据](https://celestrak.org/NORAD/documentation/gp-data-formats.php)，含在轨目录及轨道要素快照。[数据说明](licenses/credits.txt) · [USSPACECOM / Space-Track](https://www.space-track.org/documentation) |
| 气象场 | NOAA / NCEP GFS，经 NSF Unidata 及上游项目取得。[日期、单位和转换记录](licenses/gfs.txt) |

再次分享 HYG、OpenNGC 的改编数据时，应保留作者、许可链接和改动说明，遵守相同方式共享条件。数据许可分别适用于相应数据，不代表整个网站采用该许可。

## 影像、纹理与声音

- ESA/Hubble 影像库提供了 [1,087 条逐图署名与发布页](licenses/ESA-Hubble.md)。原图经缩放及 WebP 转码。一般使用条件为 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，个别作品以原始发布页的例外说明为准。[ESA/Hubble 使用条件](https://esahubble.org/copyright/)要求清晰显示完整署名，保留原有表述和在线链接。
- 首页及精选影像的原始来源、处理团队与尺寸见[精选影像署名](licenses/Featured-images.md)。[任务影像记录](licenses/nasa-archive.txt)与[太阳系观测图记录](licenses/nasa-planets.txt)列出相关图片来源。请核对 [NASA 媒体指南](https://www.nasa.gov/nasa-brand-center/images-and-media/)和 [JPL 图片使用政策](https://www.jpl.nasa.gov/jpl-image-use-policy/)，尤其留意合作机构及第三方摄影版权。
- 部分行星、地球昼夜与云层纹理来自 [Solar System Scope / INOVE](https://www.solarsystemscope.com/textures/)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用，经过缩放、接缝处理或格式转换。[上游贴图清单](https://github.com/sanyanla/planet/blob/de4588d4644b00824d241a974d97f3ccad3e5d74/integrations/solar-system-atlas/src/data/images.generated.ts)与[本项目资源记录](licenses/credits.txt)列出更多来源。其他卫星图、拼接图与底图的条件以各原始来源为准。
- 站内收录的文字引述、人物材料和图片各有来源。引文附有出处或归属提示，请保留相应说明。
- 首页配乐为 [We Never](media/we-never.mp3)，另有 Afterglow、Divine、Freedom 和 Fate 四首程序生成的配乐。详见[项目音频说明](licenses/credits.txt)。本说明未授予音频再分发许可。

使用这些资料不表示相关作者、机构或任务对星穹有任何隶属、合作或背书关系。
