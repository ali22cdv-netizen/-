// --- UTILITY: PCM to MP3 ---

export const convertPcmToMp3 = (base64PCM: string, sampleRate = 24000): Blob => {
  const binaryString = window.atob(base64PCM);
  const len = binaryString.length;
  // Gemini returns Linear PCM (16-bit Little Endian).
  // Ensure we have an even number of bytes for Int16Array
  const bufferLen = len % 2 === 0 ? len : len - 1;
  
  const int16View = new Int16Array(bufferLen / 2);
  const dataView = new DataView(new ArrayBuffer(bufferLen));

  // Copy data to buffer
  for (let i = 0; i < bufferLen; i++) {
    dataView.setUint8(i, binaryString.charCodeAt(i));
  }
  
  // Read as Int16 (Little Endian)
  for (let i = 0; i < int16View.length; i++) {
    int16View[i] = dataView.getInt16(i * 2, true);
  }

  // Use lamejs if available
  if (typeof window.lamejs !== 'undefined') {
    // Mono, SampleRate, 128kbps (High quality for Mono Voice)
    // Note: For 24kHz sample rate, MPEG2 limits bitrate. 128kbps is excellent for 24kHz mono.
    const mp3encoder = new window.lamejs.Mp3Encoder(1, sampleRate, 128); 
    const samples = int16View;
    const mp3Data = [];
    
    // Encode in chunks
    const sampleBlockSize = 1152; // multiple of 576
    for (let i = 0; i < samples.length; i += sampleBlockSize) {
      const sampleChunk = samples.subarray(i, i + sampleBlockSize);
      const mp3buf = mp3encoder.encodeBuffer(sampleChunk);
      if (mp3buf.length > 0) {
        mp3Data.push(mp3buf);
      }
    }
    
    const mp3buf = mp3encoder.flush();   // finish writing mp3
    if (mp3buf.length > 0) {
      mp3Data.push(mp3buf);
    }

    // Standard MP3 MIME type
    return new Blob(mp3Data, { type: 'audio/mpeg' });
  } else {
    console.warn("lamejs not found, falling back to WAV");
    return createWavBlob(int16View, sampleRate);
  }
};

const createWavBlob = (samples: Int16Array, sampleRate: number): Blob => {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  // RIFF chunk descriptor
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(view, 8, 'WAVE');
  
  // fmt sub-chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample

  // data sub-chunk
  writeString(view, 36, 'data');
  view.setUint32(40, samples.length * 2, true);

  // Write samples
  const offset = 44;
  for (let i = 0; i < samples.length; i++) {
    view.setInt16(offset + i * 2, samples[i], true);
  }

  return new Blob([buffer], { type: 'audio/wav' });
};

const writeString = (view: DataView, offset: number, string: string) => {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
};