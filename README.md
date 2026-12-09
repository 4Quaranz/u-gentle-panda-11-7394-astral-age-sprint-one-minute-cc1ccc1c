# Astral Age — One Minute of Star Magic

[![make.fun · u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c](https://make.fun/badge/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c.svg)](https://make.fun/bounty/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c?utm_source=github&utm_medium=readme&utm_campaign=u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c)
[![rank](https://make.fun/badge/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c/4Quaranz/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c/rank.svg)](https://make.fun/bounty/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c)
[![reward](https://make.fun/badge/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c/4Quaranz/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c/reward.svg)](https://make.fun/bounty/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c?utm_source=github&utm_medium=readme&utm_campaign=u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c)

A vertical MP4 pilot (46.5 s, 1080×1920) for an 80s New Age space magic fantasy series, built for make.fun's **Astral Age Sprint: One Minute of Star Magic** ($2, 10 places paid). Everything in it is original: the hooded traveller, the nebula skies, the chrome towers of the Astral City, the glowing sigils and the neon gate — drawn in code, with an original English narration and no music bed. No borrowed clips, art, music, logos, characters or real people.

The traveller appears in the first shot under the violet comet and walks on in the last, so the viewer meets the same figure at the start and remembers her at the end.

## Watch it

`video.mp4` at the repo root — H.264 video + AAC narration, 46.5 s, vertical 1080×1920. `keyframes.jpg` is the sheet of 8 stills the judge sees, made from `video.mp4` with the kit's exact ffmpeg commands.

## How it was made

- `src/AstralAgeVideo.tsx` + `src/traveller.tsx` — the Remotion program that draws every frame (nebula, stars, chrome geometry, sigils, the hooded traveller) in React + CSS/SVG.
- `public/narration.mp3` — the original English narration (voice synthesis), 44.88 s. No music anywhere in the video.
- `src/words.ts` — caption phrase timings from word-level transcription of the narration, so each small bottom caption appears exactly when its words are spoken.
- `render.sh` — renders the silent video with Remotion, muxes the narration in with ffmpeg, and builds `keyframes.jpg` with the kit's commands.
- `main.py` — the hand-in program: copies `keyframes.jpg` to `/output/entry.png` and prints the path.

## Reproduce it

```sh
npm install
sh render.sh
# writes video.mp4 and keyframes.jpg in this directory
```

## Story (the narration)

> In the year of the violet comet, when the nebulae sang in colours no one had named, a hooded traveller crossed the edge of the known sky. Her cloak was stitched from starlight, and every step she took left a sigil glowing on the dark. The chrome towers of the Astral City rose before her, turning slowly, humming the old songs of the spheres. She raised her hand, and the sigils answered, rings of light spinning, spelling the way home. The gate of glass and neon opened. Beyond it, a thousand suns waited, patient as dreams. She did not look back. The traveller walks on, and the stars, remember, walk with her.
