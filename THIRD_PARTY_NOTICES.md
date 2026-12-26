# Third-party software

The MIT license in this repository applies to original project files. The dependency lockfile records versions and integrity information. Third-party runtimes and generated library bundles are excluded from the source repository.

| Dependency | Use | Upstream license |
| --- | --- | --- |
| HyperFrames 0.10.75 | HTML composition, lint, snapshots and render | [Apache-2.0](https://github.com/heygen-com/hyperframes/blob/v0.10.75/LICENSE) |
| GSAP 3.15.1 | Animation timelines | [GSAP Standard License](https://gsap.com/community/standard-license/) |
| Three.js 0.180.0 | WebGL scene | [MIT](https://github.com/mrdoob/three.js/blob/r180/LICENSE) |
| esbuild 0.28.2 | Local Three.js bundle | [MIT](https://github.com/evanw/esbuild/blob/v0.28.2/LICENSE.md) |

Creating a project copies GSAP from the local npm installation with its license header. A 3D project includes a locally built Three.js bundle and the Three.js license. Keep applicable notices and review each dependency's terms before sharing a generated source project. GSAP has separate restrictions on competing visual animation tools.

FFmpeg, the browser, fonts, Blender and the optional community MCP integration are supplied separately by the user. This repository does not distribute those executables, model weights, font files, or external design skills. Use assets you have permission to use.
