# Codex Video Studio

[中文文档](../README.md) · [Storyboard](../demo/storyboard.md) · [Optional Blender render](../blender/README.md)

Turn a brief into an editable storyboard, HTML animation and checked MP4 with a repository-scoped Codex skill. The CLI also works on its own. The ten-second ARC 01 demo generates a 3D timer and synchronized mechanical clicks locally.

![Three frames from the rendered ARC 01 timer demo](arc01.jpg)

## Render the demo

Install Node.js 22.19 or newer, FFmpeg with H.264 and AAC support, ffprobe, and Chrome, Chromium or Edge. Install a Chinese font such as Noto Sans CJK SC to display the sample titles. The 3D demo needs WebGL 2.

```sh
git clone https://github.com/FenGyUzz666/codex-video-studio.git
cd codex-video-studio
npm ci --ignore-scripts
npm run doctor
npm run demo
node studio.mjs render work/arc01 exports/arc01.mp4
```

The output includes a six-frame contact sheet at `exports/arc01-check.jpg`. Use fresh target names for each revision. To override automatic detection, set `HYPERFRAMES_BROWSER_PATH`, `HYPERFRAMES_FFMPEG_PATH` or `HYPERFRAMES_FFPROBE_PATH` to an absolute executable path. Windows 11 has been tested. Linux and macOS discovery paths are unverified.

## Make a film

Open the cloned repository in Codex and invoke the [skill](../.agents/skills/video-studio/SKILL.md) in a new chat. For example, put your footage in `work/input/` and ask for the following.

> $video-studio Create a 20-second widescreen launch video using the screen capture and logo in work/input. Show the three steps from import to export. Keep the clicks. Add short English captions. Deliver the storyboard, editable project and MP4.

For the manual workflow, run these commands from the repository root.

```sh
node studio.mjs new work/film
# Edit work/film/storyboard.md and index.html. Put media in assets/.
node studio.mjs lint work/film
node studio.mjs frames work/film work/proof
node studio.mjs render work/film exports/film.mp4
```

- Append `3d` to the new command to build Three.js locally. Include `lib/three.min.js` and draw from the `hf-seek` event as shown in [the sample](../demo/index.html).
- Keep the root dimensions, positive integer fps, duration in seconds, CSS size and animation timeline in sync. Set `data-expect-audio` to `true` for AAC or `false` for silent video. This declares your expectation. Supply the actual sound via audio or video elements.
- Software encoding is the default. Append `--gpu` to the render command to request hardware encoding. The CLI checks the output streams, frame count, timing and dimensions and decodes the whole film. Review the images and listen for synchronization problems.
- Run `npm test` for local regression checks. Use the demo to verify real browser capture and encoding.
- Only render trusted compositions. JavaScript and remote assets can access the network. The CLI disables HyperFrames telemetry and update checks. Model requests and external services have separate privacy implications.

[MIT](../LICENSE) covers original project files. See [dependency licenses](../THIRD_PARTY_NOTICES.md) before redistributing projects. This is an independent community project.
