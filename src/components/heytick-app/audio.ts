export const TRACKS = [
  { label: "lofi.mp3" },
  { label: "rain-beats.mp3" },
  { label: "study-tape.mp3" },
];

let context: AudioContext | null = null;
let stopCurrent: (() => void) | null = null;
let playing = false;
let trackIndex = 0;

function ctx() {
  if (!context) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    context = new AudioCtx();
  }
  return context;
}

function chord(audio: AudioContext, destination: AudioNode, notes: number[], type: OscillatorType, volume: number) {
  const gain = audio.createGain();
  gain.gain.value = volume;
  gain.connect(destination);
  const oscs = notes.map((freq, index) => {
    const osc = audio.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = (index - 1) * 4;
    osc.connect(gain);
    osc.start();
    return osc;
  });
  return () => {
    oscs.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        /* already stopped */
      }
    });
    gain.disconnect();
  };
}

function startTrack(index: number) {
  const audio = ctx();
  void audio.resume();
  const master = audio.createGain();
  master.gain.value = 0.9;
  master.connect(audio.destination);
  const stops: Array<() => void> = [];
  if (index === 1) {
    const seconds = 2;
    const buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const noise = audio.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 700;
    const gain = audio.createGain();
    gain.gain.value = 0.08;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    noise.start();
    stops.push(() => {
      noise.stop();
      gain.disconnect();
    });
    stops.push(chord(audio, master, [220, 277, 330], "sine", 0.03));
  } else if (index === 2) {
    stops.push(chord(audio, master, [349, 440, 523], "triangle", 0.035));
  } else {
    stops.push(chord(audio, master, [196, 247, 294, 370], "sine", 0.045));
  }
  stopCurrent = () => {
    stops.forEach((stop) => stop());
    master.disconnect();
  };
}

export function audioState() {
  return { playing, trackIndex, label: TRACKS[trackIndex].label };
}

export function toggleAudio() {
  if (playing) {
    stopCurrent?.();
    stopCurrent = null;
    playing = false;
    return audioState();
  }
  startTrack(trackIndex);
  playing = true;
  return audioState();
}

export function nextTrack() {
  trackIndex = (trackIndex + 1) % TRACKS.length;
  if (playing) {
    stopCurrent?.();
    startTrack(trackIndex);
  }
  return audioState();
}

export function playTick() {
  try {
    const audio = ctx();
    if (audio.state === "suspended") void audio.resume();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "triangle";
    osc.frequency.value = 740;
    gain.gain.setValueAtTime(0.04, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.08);
  } catch {
    /* a blocked audio context just skips the tick */
  }
}

export function stopAudio() {
  stopCurrent?.();
  stopCurrent = null;
  playing = false;
  void context?.close();
  context = null;
}
