---
name: video-studio
description: Plan, build, revise, or review local videos in this repository with HyperFrames and GSAP. Use for product films, screen demos, motion graphics, footage edits, storyboards, and MP4 exports.
---

# Video Studio

Use the user's language for discussion and the requested audience's language for the film. Preserve approved copy. For a script or storyboard request, deliver the plan and stop there. Keep review-only work read-only.

## Plan the shots

Identify the audience, running time, delivery format, and one idea the footage can demonstrate. Default to landscape 1920 × 1080 at 30 fps when the brief leaves the format open. Resolve missing facts or rights that would change the work. State reversible design choices briefly.

Check source durations, rotation, and audio streams with ffprobe when working with footage. Use actual product captures for feature demonstrations. Keep originals intact. Get authorization before using signed-in sessions, sending media to external services, incurring charges, or publishing.

Write the script and timed storyboard together. For each shot, record the visible action, exact copy or narration, source in/out points, and sound cues. Budget reading time for the actual language. Match the end of the last shot to the requested duration.

## Build an editable project

Run the following commands from the repository root. Consult the root README for local setup if a dependency is missing. Use the project's Node dependencies. Leave `starter/` and `demo/` unchanged.

For a new project, run `node studio.mjs new work/film`. For Three.js shots use `node studio.mjs new work/film 3d` instead. Choose a fresh name if the directory exists. For revisions, edit the requested project in place. Copy only the assets needed for this cut into its `assets/` directory.

Replace the generated storyboard and `index.html` with the film's own content. Use `starter/` for the minimal composition and `demo/` for a worked example. Keep type and color consistent with the subject. Give each cut a visual cue, such as a gesture that continues into the next shot.

- On the root element keep `data-composition-id`, positive integer `data-width`, `data-height`, and `data-fps`, and a positive `data-duration` in seconds. Match the stage CSS to the frame size.
- Set `data-expect-audio="true"` for an AAC track or `data-expect-audio="false"` for no track. This declares the expected export. Add actual audio sources separately. For video clips, set timeline placement with `data-start`, source offset with `data-media-start`, and length with `data-duration`. Use `data-has-audio="true"` to retain source audio or `muted` to omit it.
- Use the local GSAP library and a paused timeline. Place cues at absolute times in seconds, then register the timeline under the composition ID in `window.__timelines`. Keep the final hold within the composition duration.
- For Three.js, derive each frame from `event.detail.time` on `hf-seek` as in the demo. Seeking backward should reproduce the same image. For detailed offline renders, consult `blender/README.md` only when needed. Blender and MCP are optional.

## Verify the requested deliverable

1. Run `node studio.mjs lint work/film` and resolve errors. For source-only delivery, check local asset references, timing, and copy, then return the project without rendering.
2. For visual proofs or a final cut, run `node studio.mjs frames work/film work/proof`. Inspect the images for missing glyphs, cropping, legibility, and framing. Adjust the project and use a fresh proof directory for each pass.
3. For a final MP4, run `node studio.mjs render work/film exports/film.mp4`. Use a fresh filename for revisions. Check the output against the storyboard at the opening, transitions, and end. Verify caption and audio synchronization where applicable. A valid audio stream can still contain silence.

Return the requested files and distinguish automated checks from visual inspection and listening. Report any unverified elements.
