/**
 * The sounds the app plays, recorded instead of heard: the browser's audio
 * output is replaced before the app starts. The app renders each effect
 * into a buffer of its own length, so the length names the effect.
 *
 * Imported by file path, like the other helpers.
 */

import type { Page } from "@playwright/test";

/** One played effect: its length in ms, its loudness and its pitch in Hz. */
export interface PlayedSound {
  ms: number;
  volume: number;
  hz: number;
}

/** Record every sound from the next page load on. */
export async function recordSounds(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const played: PlayedSound[] = [];
    Object.assign(window, { playedSounds: played });
    class RecordingContext {
      sampleRate = 44100;
      state = "running";
      destination = {};
      createBuffer(_channels: number, length: number) {
        const samples = new Float32Array(length);
        return { samples, getChannelData: () => samples };
      }
      createGain() {
        return { gain: { value: 1 }, connect: () => undefined };
      }
      createBufferSource() {
        const source = {
          buffer: null as { samples: Float32Array } | null,
          output: null as { gain: { value: number } } | null,
          connect(output: { gain: { value: number } }) {
            source.output = output;
          },
          start() {
            const samples = source.buffer?.samples ?? new Float32Array();
            const head = samples.slice(0, 2205);
            let rises = 0;
            head.forEach((value, i) => {
              if (i > 0 && head[i - 1] < 0 && value >= 0) rises += 1;
            });
            played.push({
              ms: Math.round((samples.length / 44100) * 1000),
              volume: source.output?.gain.value ?? 0,
              hz: rises * 20,
            });
          },
        };
        return source;
      }
    }
    Object.assign(window, { AudioContext: RecordingContext });
  });
}

/** The sounds since the last call. */
export async function takeSounds(page: Page): Promise<PlayedSound[]> {
  return page.evaluate(() =>
    (window as unknown as { playedSounds: PlayedSound[] }).playedSounds.splice(
      0,
    ),
  );
}
