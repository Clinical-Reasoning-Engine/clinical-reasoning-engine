// A heartbeat made with the browser's own sound generator (Web Audio), so there
// is no recording to license. Each beat is two short low thumps: "lub" when the
// valves between the heart's chambers close, and a shorter, higher "dub" when
// the valves out of the heart close.

/** How long it plays before it stops by itself. */
const SECONDS = 12;

function thump(audio: AudioContext, at: number, pitch: number, length: number, volume: number) {
  const tone = audio.createOscillator();
  const loudness = audio.createGain();
  tone.frequency.setValueAtTime(pitch, at);
  tone.frequency.exponentialRampToValueAtTime(pitch * 0.6, at + length);
  // Quick rise, then fade: without this each thump would be a click.
  loudness.gain.setValueAtTime(0.0001, at);
  loudness.gain.exponentialRampToValueAtTime(volume, at + 0.015);
  loudness.gain.exponentialRampToValueAtTime(0.0001, at + length);
  tone.connect(loudness).connect(audio.destination);
  tone.start(at);
  tone.stop(at + length + 0.02);
}

/**
 * Starts the heartbeat and returns a function that stops it. onEnd runs once,
 * when it stops for any reason. A browser without sound just stays quiet: the
 * words on screen say the same thing.
 */
export function playHeartbeat(beatsPerMinute: number, onEnd: () => void): () => void {
  let audio: AudioContext | null = null;
  try {
    audio = new AudioContext();
    const beat = 60 / beatsPerMinute;
    for (let at = 0.05; at < SECONDS; at += beat) {
      thump(audio, at, 95, 0.13, 0.9);
      thump(audio, at + beat * 0.42, 130, 0.09, 0.55);
    }
  } catch {
    // No sound here.
  }
  let ended = false;
  const stop = () => {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    void audio?.close();
    onEnd();
  };
  const timer = setTimeout(stop, SECONDS * 1000);
  return stop;
}
