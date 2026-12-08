# PIXELSYNTH (workshop fork)

A browser-based synthesizer for turning images into sound, created by [Olivia Jack](https://ojack.github.io).

- Original project: [ojack/PIXELSYNTH](https://github.com/ojack/PIXELSYNTH)
- Original site: [ojack.xyz/PIXELSYNTH](https://ojack.xyz/PIXELSYNTH/)

This fork adds a built-in recorder so that workshop participants can save what they make.

**Live version:** [adasha.github.io/PIXELSYNTH](https://adasha.github.io/PIXELSYNTH/)

## Recording your sound

1. Open the live version and click the screen to start the synth.
2. Press **● REC** at the bottom of the screen.
3. Play.
4. Press **■ STOP**. A `.wav` file downloads to your Downloads folder.

Your device's volume and mute settings don't affect the recording.

## Changes from the original

- Added `js/recorder.js`. It captures everything the synth sends to the speakers and saves it as a lossless stereo WAV file.
- Added one `<script>` tag to `index.html` to load it.

## Licence

PIXELSYNTH is licensed under the GNU Affero General Public License v3.0. This fork, including the recorder, is distributed under the same licence. See [LICENSE](LICENSE).
