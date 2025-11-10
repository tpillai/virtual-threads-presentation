function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

function writeWavHeader(samples: Int16Array, sampleRate: number, numChannels: number): Uint8Array {
  const buffer = new ArrayBuffer(44);
  const view = new DataView(buffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + samples.byteLength, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, samples.byteLength, true);

  return new Uint8Array(buffer);
}

export const createAudioUrlFromBase64PCM = (base64: string): string => {
  if (!base64) return '';
  
  const decoded = decode(base64);
  const samples = new Int16Array(decoded.buffer);
  
  const sampleRate = 24000; // Gemini TTS default sample rate
  const numChannels = 1;

  const header = writeWavHeader(samples, sampleRate, numChannels);
  const wavBlob = new Blob([header, samples], { type: 'audio/wav' });
  
  return URL.createObjectURL(wavBlob);
};
