import { execFileSync } from 'node:child_process';
import { accessSync, constants, copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { delimiter, dirname, isAbsolute, join, resolve } from 'node:path';
import { buildSync } from 'esbuild';
import { makeClicks } from './demo/foley.mjs';

const home = import.meta.dirname;
const modules = join(home, 'node_modules');
const hf = join(modules, 'hyperframes/bin/hyperframes.mjs');
const win = process.platform === 'win32';

function executable(variable, names, extra = []) {
  const path = (process.env.PATH || '').split(delimiter).filter(p => isAbsolute(p));
  const options = process.env[variable] ? [process.env[variable]] : [
    ...path.flatMap(dir => names.map(name => join(dir, name + (win ? '.exe' : '')))),
    ...extra,
  ];
  for (const file of options) {
    if (!isAbsolute(file) || !statSync(file, { throwIfNoEntry: false })?.isFile()) continue;
    try {
      accessSync(file, constants.X_OK);
      return file;
    } catch { /* Try the next executable on PATH. */ }
  }
  throw Error('Could not find ' + names[0] + '. Set ' + variable + ' to its absolute path.');
}

function tools() {
  const browsers = win
    ? [process.env.PROGRAMFILES, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA]
        .filter(Boolean).flatMap(base => [join(base, 'Microsoft/Edge/Application/msedge.exe'),
          join(base, 'Google/Chrome/Application/chrome.exe')])
    : ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
       '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
       '/Applications/Chromium.app/Contents/MacOS/Chromium'];
  return {
    HYPERFRAMES_FFMPEG_PATH: executable('HYPERFRAMES_FFMPEG_PATH', ['ffmpeg']),
    HYPERFRAMES_FFPROBE_PATH: executable('HYPERFRAMES_FFPROBE_PATH', ['ffprobe']),
    HYPERFRAMES_BROWSER_PATH: executable('HYPERFRAMES_BROWSER_PATH',
      ['google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge', 'msedge', 'chrome'], browsers),
  };
}

function unused(file) {
  if (existsSync(file)) throw Error('Choose a new path. Already exists: ' + file);
}

function create(dir, demo, three) {
  unused(dir);
  mkdirSync(dirname(dir), { recursive: true });
  mkdirSync(dir);
  mkdirSync(join(dir, 'assets'));
  const lib = join(dir, 'lib');
  mkdirSync(lib);
  for (const file of ['index.html', 'storyboard.md']) {
    copyFileSync(join(home, demo ? 'demo' : 'starter', file), join(dir, file));
  }
  copyFileSync(join(modules, 'gsap/dist/gsap.min.js'), join(lib, 'gsap.min.js'));
  if (three) {
    buildSync({ absWorkingDir: home, entryPoints: ['three'], bundle: true, minify: true,
      format: 'iife', globalName: 'THREE', outfile: join(lib, 'three.min.js') });
    copyFileSync(join(modules, 'three/LICENSE'), join(lib, 'three-LICENSE'));
  }
  if (demo) {
    copyFileSync(join(home, 'demo/dial.js'), join(dir, 'dial.js'));
    makeClicks(join(dir, 'dial.wav'));
  }
  console.log('Created', dir);
}

function composition(dir) {
  const html = readFileSync(join(dir, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const root = html.match(/<[^>]*\sdata-composition-id\s*=\s*["'][^"']+["'][^>]*>/i)?.[0];
  if (!root) throw Error('Missing root data-composition-id.');
  const attr = key => root.match(new RegExp("\\sdata-" + key + "\\s*=\\s*['\"]([^'\"]+)['\"]"))?.[1];
  const [width, height, seconds, fps] = ['width', 'height', 'duration', 'fps'].map(k => Number(attr(k)));
  if (![width, height, fps].every(n => Number.isInteger(n) && n > 0) ||
      !Number.isFinite(seconds) || seconds <= 0) {
    throw Error('Set positive integer data-width, data-height, data-fps and positive data-duration.');
  }
  const sound = attr('expect-audio');
  if (!['true', 'false'].includes(sound)) throw Error('Set data-expect-audio to true or false.');
  return { width, height, seconds, fps, sound: sound === 'true' };
}

function run(command, args, env) {
  execFileSync(command, args, { env, stdio: 'inherit', windowsHide: true });
}

function check(output, sheet, { width, height, seconds, fps, sound }, env) {
  const { streams } = JSON.parse(execFileSync(env.HYPERFRAMES_FFPROBE_PATH,
    ['-v', 'error', '-show_streams', '-of', 'json', output], { encoding: 'utf8' }));
  const video = streams.find(s => s.codec_type === 'video');
  const audio = streams.find(s => s.codec_type === 'audio');
  const [num, den] = (video?.avg_frame_rate || '').split('/').map(Number);
  if (video?.codec_name !== 'h264' || video.width !== width || video.height !== height ||
      num / den !== fps || !(Math.abs(video.duration - seconds) <= 1 / fps + .001) ||
      !(Math.abs(video.nb_frames - seconds * fps) <= 1)) {
    throw Error('Video format, dimensions, timing or frame count differ from the composition.');
  }
  if (sound ? audio?.codec_name !== 'aac' : Boolean(audio)) throw Error('Unexpected audio layout.');
  run(env.HYPERFRAMES_FFMPEG_PATH, ['-v', 'error', '-xerror', '-i', output, '-f', 'null', '-'], env);
  const filter = 'fps=6/' + video.duration + ',scale=512:-2,tile=3x2:padding=4:color=white';
  run(env.HYPERFRAMES_FFMPEG_PATH, ['-v', 'error', '-n', '-i', output, '-vf', filter,
    '-frames:v', '1', '-q:v', '2', sheet], env);
  if (!existsSync(sheet)) throw Error('Missing contact sheet.');
  console.log('Verified', output, video.nb_frames, 'frames,', fps, 'fps,', audio?.codec_name || 'silent', sheet);
}

function main([action, folder, target, flag, ...rest]) {
  if (action === 'doctor' && !folder) {
    const paths = tools();
    for (const [key, value] of Object.entries(paths)) console.log(key, value);
    for (const bin of [paths.HYPERFRAMES_FFMPEG_PATH, paths.HYPERFRAMES_FFPROBE_PATH])
      console.log(execFileSync(bin, ['-version'], { encoding: 'utf8' }).split('\n')[0]);
    return;
  }
  if (!folder || rest.length || (flag && !(action === 'render' && flag === '--gpu')) ||
      !['new', 'demo', 'lint', 'frames', 'render'].includes(action) ||
      (action === 'new' && target && target !== '3d') ||
      (['demo', 'lint'].includes(action) && target) || (['frames', 'render'].includes(action) && !target)) {
    throw Error('node studio.mjs doctor | new DIR [3d] | demo DIR | lint DIR | frames DIR OUT | render DIR OUT.mp4 [--gpu]');
  }
  const dir = resolve(folder);
  if (action === 'demo' || action === 'new') return create(dir, action === 'demo', action === 'demo' || target === '3d');
  const spec = composition(dir);
  const env = {
    ...process.env, CI: '1', DO_NOT_TRACK: '1', HYPERFRAMES_NO_TELEMETRY: '1',
    HYPERFRAMES_NO_UPDATE_CHECK: '1', HYPERFRAMES_SKIP_SKILLS: '1',
    HYPERFRAMES_CONFIG_DIR: join(home, '.studio/config'), HYPERFRAMES_CACHE_DIR: join(home, '.studio/cache'),
  };
  if (action === 'lint') return run(process.execPath, [hf, 'lint', dir], env);
  const output = resolve(target);
  unused(output);
  Object.assign(env, tools());
  if (action === 'frames') return run(process.execPath,
    [hf, 'snapshot', dir, '--frames', '8', '--output', output], env);
  if (!/\.mp4$/i.test(output)) throw Error('Output filename must end in .mp4');
  const sheet = output.slice(0, -4) + '-check.jpg';
  unused(sheet);
  mkdirSync(dirname(output), { recursive: true });
  run(process.execPath, [hf, 'render', dir, '--workers', '1', '--strict', '--no-best-effort',
    '--frames-cache-dir', 'off', '--fps', String(spec.fps), ...(flag ? [flag] : []), '--output', output], env);
  check(output, sheet, spec, env);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
