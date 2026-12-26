# Optional Blender render

Render an original ARC 01 focus timer as a 960 × 540 PNG. The script builds the scene in memory with Blender's bundled Python and uses 20 Cycles samples. It needs no external assets, third-party add-ons, or credentials.

Install [Blender](https://www.blender.org/download/) with Cycles and run from the repository root. These commands assume `blender` is on your PATH. Both modes were tested with Blender 5.3.1 on Windows.

## CPU (default)

```sh
blender -b --factory-startup --disable-autoexec --offline-mode --python-exit-code 2 -P blender/blender-test.py -- arc01.png
```

## NVIDIA OptiX

```sh
blender -b --factory-startup --disable-autoexec --offline-mode --python-exit-code 2 -P blender/blender-test.py -- arc01-optix.png --optix
```

The OptiX command requires a compatible GPU and driver. If Blender cannot find an OptiX device, use the CPU command. Check the console for the selected device and the final `Created` message.

Choose a new PNG filename in an existing, writable directory for each run. The script refuses to overwrite files. It runs in a separate background process without saving preferences or a `.blend` file.

## Optional interactive control

[MCP for Blender](https://github.com/ahujasid/mcp-for-blender) is a separate community integration for controlling a live Blender session. Install it separately only if you need interactive control. Its add-on can execute Python. Keep the socket on localhost, review the project's [security and telemetry guidance](https://github.com/ahujasid/mcp-for-blender#limitations--security-considerations), and keep client configuration and credentials outside this repository.
