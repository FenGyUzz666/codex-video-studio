# Codex Video Studio

[English](docs/README.en.md) · [样片分镜](demo/storyboard.md) · [18 个工具怎么选](docs/toolkit.md) · [Blender](blender/README.md)

把产品介绍、素材和创意交给 Codex，得到一份可修改的分镜、一套本地动画工程、一支 MP4 和一张检查图。也可以直接用命令行制作，全程无需视频生成服务的密钥。

![弧刻 ARC 01 实际导出画面，依次展示产品、旋转计时和片尾](docs/arc01.jpg)

**先试一支 10 秒的产品片。** 弧刻 ARC 01 是虚构的桌面计时器。表壳、刻度和反射由 Three.js 绘制，GSAP 控制运镜，表盘每跳一分钟，程序就合成一次机械卡点声。你可以在 [dial.js](demo/dial.js) 改材质，在 [index.html](demo/index.html) 改文案和节奏。

## 快速开始

准备 [Node.js](https://nodejs.org/) 22.19 或更高版本、[FFmpeg 和 ffprobe](https://ffmpeg.org/download.html)、Chrome、Chromium 或 Edge。FFmpeg 需要支持 H.264 和 AAC。确保系统安装了可显示中文的字体，例如思源黑体或 Noto Sans CJK SC。示例的 3D 镜头需要 WebGL 2。

```sh
git clone https://github.com/FenGyUzz666/codex-video-studio.git
cd codex-video-studio
npm ci --ignore-scripts
npm run doctor
npm run demo
node studio.mjs render work/arc01 exports/arc01.mp4
```

打开 `exports/arc01.mp4` 看成片，`exports/arc01-check.jpg` 是六帧检查图。第二次试渲染时直接改工程，再换一个输出名，例如 `exports/arc01-v2.mp4`。新建、校样和导出都会拒绝已有目标，保留之前的工作。

## 让 Codex 当导演

在 Codex 打开克隆后的仓库根目录，在新对话中调用 [项目内技能](.agents/skills/video-studio/SKILL.md)。无需修改全局配置。把素材放进已被 Git 忽略的 `work/input/`，也可以给出已获授权的本地素材路径。

> $video-studio 用 work/input 里的 Logo 和录屏做一支 20 秒的横屏产品片。面向第一次使用的人，演示从导入到导出的三个关键动作。保留操作声，配中文字幕。先给我分镜，等我确认再出片。

也可以直接要求交付成片。Codex 负责理解需求、撰写分镜、编写动画和复查画面。命令行负责创建、渲染和校验工程。默认 1920×1080、30 fps。制作时只修改生成的工程，保留原模板便于复用。

## 自己动手做一支片

```sh
node studio.mjs new work/film
# 编辑 work/film/storyboard.md 和 index.html，放入 assets 目录下的素材
node studio.mjs lint work/film
node studio.mjs frames work/film work/proof
node studio.mjs render work/film exports/film.mp4
```

| 你需要做什么 | 在哪里改 |
| --- | --- |
| 编排脚本和节奏 | 在 `storyboard.md` 标注画面、台词、声音、入点和出点。 |
| 更换文字与素材 | 在 `index.html` 修改 HTML 和样式，用相对路径引用 `assets/`。将 GSAP 时间线保持暂停，并按秒定位。 |
| 加入 3D 镜头 | 新建时运行 `node studio.mjs new work/model 3d`。按[示例](demo/index.html)引用 `lib/three.min.js`，按 `hf-seek` 的时间绘制。 |
| 改竖屏或时长 | 主合成的 `data-width`、`data-height`、`data-fps` 为正整数，`data-duration` 为秒。同步更新 CSS、视口、时间线和素材尾点。 |
| 保留原声 | 主合成设 `data-expect-audio="true"`，添加音源。视频保留声音用 `data-has-audio="true"`，静音用 `muted`。无声成片声明 `data-expect-audio="false"`。 |
| 尝试硬件编码 | 在 render 命令最后加 `--gpu`。默认使用软件编码、一个渲染进程。浏览器绘图加速单独检测。 |

比如从本地录屏的第 2 秒开始截取 5 秒，放在主合成的标题之前。请同时声明预期音轨并确认素材时长足够。

```html
<video id="screen" class="media" src="assets/screen.mp4" playsinline
  data-start="0" data-media-start="2" data-duration="5"
  data-track-index="0" data-has-audio="true"></video>
```

`lint` 检查合成结构，`frames` 生成八张校样和拼图。导出后使用 ffprobe 检查编码、宽高、帧率、时长、帧数和音轨，再由 FFmpeg 完整解码。请人工复查中文、转场、声音和同步。音轨存在并不能证明声音正常。

## 环境、隐私和许可

- 运行 `npm run doctor` 检查路径与版本。找不到程序时，设置环境变量 `HYPERFRAMES_BROWSER_PATH`、`HYPERFRAMES_FFMPEG_PATH`、`HYPERFRAMES_FFPROBE_PATH`，值为对应可执行文件的绝对路径。命令行会复用本机浏览器，不需要登录浏览器账号。
- Windows 11 已实测。macOS、Linux 提供路径查找逻辑，尚未实机验证。运行 `npm test` 可检查生成工程、示例音效、无效参数及重名保护。完整出片请跑上面的快速开始。
- 安装依赖需要 npm 软件源。渲染器读取本地工程，命令关闭 HyperFrames 遥测和更新检查。工程可以执行 JavaScript，请先审阅外来代码和远程资源。Codex 的模型调用、云服务及上传有单独的数据处理范围。不要提交客户原片、授权凭据或缓存。
- [Blender 后台静帧](blender/README.md)是独立可选示例。交互用的 MCP 插件、自动听写模型和云服务均不随项目安装。
- 原创代码、示例和文档采用 [MIT](LICENSE)。依赖遵循[各自的许可](THIRD_PARTY_NOTICES.md)，其中 GSAP 采用专有标准许可。项目由社区独立维护。
