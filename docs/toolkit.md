# 视频制作工具怎么选

制作普通横屏宣传片时，用 Codex 整理脚本和分镜，GSAP 编排动效，HyperFrames 合成画面，FFmpeg 和 ffprobe 处理并检查成片。项目依赖与运行环境按仓库首页说明准备。下面列出 18 个项目的适用场景，无需逐项安装。

| 编号 | 上游项目 | 在本工作流中的用途 |
| --- | --- | --- |
| 01 | [Codex CLI](https://github.com/openai/codex) | 用自然语言提出需求，让 Codex 编写分镜、修改工程和运行检查。也可以直接调用仓库里的 Node 命令。 |
| 02 | [Impeccable](https://github.com/pbakaus/impeccable) | 需要先改进网站界面时，可用它审查排版、层次和交互。 |
| 03 | [Meng To Skills](https://github.com/MengTo/Skills) | 需要设计镜头衔接时，可查阅其中的转场技巧。 |
| 04 | [Motion Design Skill](https://github.com/LottieFiles/motion-design-skill) | 需要调整入场时长、缓动或多个元素的先后顺序时，可查阅动效原则。 |
| 05 | [Remotion](https://github.com/remotion-dev/remotion) | 已有 React 视频模板或需批量生成多版成片时，可评估这套渲染方案。 |
| 06 | [Remotion Skills](https://github.com/remotion-dev/skills) | 配合 Remotion 工程使用，覆盖字幕、组件编排和渲染。 |
| 07 | [HyperFrames](https://github.com/heygen-com/hyperframes) | 本项目的合成引擎，负责检查 HTML 工程、生成校样和渲染视频。 |
| 08 | [video-use](https://github.com/browser-use/video-use) | 适合按转写稿剪口播。其默认流程调用 ElevenLabs，使用前需确认音频外发授权和费用。 |
| 09 | [onetake](https://github.com/feitangyuan/onetake) | 适合研究连续运镜。上游仓库采用非商业许可，商业项目需另获授权。 |
| 10 | [huashu-motion](https://github.com/alchaincyf/huashu-motion) | 另一套产品短片制作方案。采用前先验证操作系统兼容性和片尾署名设置。 |
| 11 | [Three.js](https://github.com/mrdoob/three.js) | 用于实时三维模型、材质、灯光和相机。新建三维工程时选择 `3d`。 |
| 12 | [React Three Fiber](https://github.com/pmndrs/react-three-fiber) | 在 React 组件中组织 Three.js 场景。当前 HTML 模板可直接使用 Three.js。 |
| 13 | [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) | 可选的社区插件，适用于交互控制 Blender。精细建模可单独选用 Blender，后台渲染无需 MCP。 |
| 14 | [GSAP](https://github.com/greensock/GSAP) | 本项目用它按秒编排文字、界面和镜头动画，便于定位到指定时间检查画面。 |
| 15 | [Motion Canvas](https://github.com/motion-canvas/motion-canvas) | 适合用代码逐步展示图形变化，制作原理讲解和教学动画。 |
| 16 | [Lottie Web](https://github.com/airbnb/lottie-web) | 收到 Lottie JSON 动画后，可用这个网页播放器接入素材。 |
| 17 | [EffectCraft](https://github.com/storytold/effectcraft) | 适合试验图层特效和合成。上游标注为 Alpha，交付前先用实际素材验证效果。 |
| 18 | [FFmpeg](https://github.com/FFmpeg/FFmpeg) | 负责音视频处理、转码与解码检查。配套的 ffprobe 可读取时长、帧率和音视频轨道。 |

第 03、04 项仅提供上游链接，这两套第三方指南均未随仓库分发。选用额外工具或素材前，按实际用途核对上游许可、数据去向和费用。
