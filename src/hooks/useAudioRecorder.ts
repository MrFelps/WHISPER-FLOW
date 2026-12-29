import { useCallback, useRef, useState } from 'react';

function downsampleTo16k(buffer: Float32Array, inputSampleRate: number): Float32Array {
  const targetRate = 16000;
  if (inputSampleRate === targetRate) return buffer;
  const ratio = inputSampleRate / targetRate;
  const newLen = Math.round(buffer.length / ratio);
  const result = new Float32Array(newLen);
  let offsetResult = 0;
  let offsetBuffer = 0;
  while (offsetResult < result.length) {
    const nextOffset = Math.round((offsetResult + 1) * ratio);
    let accum = 0;
    let count = 0;
    for (let i = offsetBuffer; i < nextOffset && i < buffer.length; i++) {
      accum += buffer[i];
      count++;
    }
    result[offsetResult] = count > 0 ? accum / count : 0;
    offsetResult++;
    offsetBuffer = nextOffset;
  }
  return result;
}

export function useAudioRecorder(onLevel?: (level: number) => void) {
  const [recording, setRecording] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const chunksRef = useRef<Float32Array[]>([]);
  const startTimeRef = useRef<number>(0);

  const start = useCallback(async () => {
    if (ctxRef.current) return;
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);

      // Voice cleanup chain: cut low-end hum/fan (<85Hz) + boost quiet speech via compressor
      const highpass = audioCtx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 85;

      const compressor = audioCtx.createDynamicsCompressor();
      compressor.threshold.value = -32;
      compressor.knee.value = 24;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.15;

      const processor = audioCtx.createScriptProcessor(4096, 1, 1);

      chunksRef.current = [];
      startTimeRef.current = Date.now();

      processor.onaudioprocess = (e) => {
        const input = e.inputBuffer.getChannelData(0);
        const copy = new Float32Array(input.length);
        copy.set(input);
        chunksRef.current.push(copy);

        let sum = 0;
        for (let i = 0; i < input.length; i++) sum += input[i] * input[i];
        const rms = Math.min(1, Math.sqrt(sum / input.length) * 4.2);
        onLevel?.(rms);
      };

      source.connect(highpass);
      highpass.connect(compressor);
      compressor.connect(processor);
      processor.connect(audioCtx.destination);

      ctxRef.current = audioCtx;
      streamRef.current = stream;
      processorRef.current = processor;
      setRecording(true);
    } catch (err) {
      setMicError(err instanceof Error ? err.message : 'Microfone indisponível');
    }
  }, [onLevel]);

  const stop = useCallback(async (): Promise<{ samples: Float32Array; durationMs: number }> => {
    const durationMs = Math.max(200, Date.now() - startTimeRef.current);
    const sampleRate = ctxRef.current?.sampleRate || 48000;

    processorRef.current?.disconnect();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    await ctxRef.current?.close();

    processorRef.current = null;
    streamRef.current = null;
    ctxRef.current = null;
    setRecording(false);
    onLevel?.(0);

    const totalLen = chunksRef.current.reduce((acc, c) => acc + c.length, 0);
    const merged = new Float32Array(totalLen);
    let offset = 0;
    for (const chunk of chunksRef.current) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }
    chunksRef.current = [];
    return { samples: downsampleTo16k(merged, sampleRate), durationMs };
  }, [onLevel]);

  return { recording, micError, start, stop };
}
