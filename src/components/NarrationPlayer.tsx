import { GoogleGenAI, Modality } from "@google/genai";
import { useState, useRef } from "react";
import { Play, Square, Loader2, Volume2, Download } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface NarrationPlayerProps {
  text: string;
  onProgress?: (progress: number) => void;
}

export default function NarrationPlayer({ text, onProgress }: NarrationPlayerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioData, setAudioData] = useState<ArrayBuffer | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const durationRef = useRef<number>(0);

  const stopNarration = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setIsPlaying(false);
    if (onProgress) onProgress(0);
  };

  const updateProgress = () => {
    if (!audioContextRef.current || !isPlaying) return;
    
    const currentTime = audioContextRef.current.currentTime - startTimeRef.current;
    const progress = Math.min(currentTime / durationRef.current, 1);
    
    if (onProgress) onProgress(progress);
    
    if (progress < 1) {
      animationFrameRef.current = requestAnimationFrame(updateProgress);
    } else {
      setIsPlaying(false);
    }
  };

  const generateNarration = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompt = `Narration for a serious documentary. 
      Voice: Hindi Male. 
      Tone: Documentary, Serious. 
      Pacing: Medium.
      
      Text: ${text}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Fenrir' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      
      if (base64Audio) {
        const binaryString = window.atob(base64Audio);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const arrayBuffer = bytes.buffer;
        setAudioData(arrayBuffer);

        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
            sampleRate: 24000,
          });
        }

        const audioContext = audioContextRef.current;
        const pcmData = new Int16Array(arrayBuffer);
        const floatData = new Float32Array(pcmData.length);
        
        for (let i = 0; i < pcmData.length; i++) {
          floatData[i] = pcmData[i] / 32768.0;
        }

        const audioBuffer = audioContext.createBuffer(1, floatData.length, 24000);
        audioBuffer.getChannelData(0).set(floatData);
        durationRef.current = audioBuffer.duration;

        stopNarration();

        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        
        sourceNodeRef.current = source;
        startTimeRef.current = audioContext.currentTime;
        source.start(0);
        setIsPlaying(true);
        animationFrameRef.current = requestAnimationFrame(updateProgress);
      }
    } catch (error) {
      console.error("Narration generation failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadAudio = () => {
    if (!audioData) return;

    // Create WAV header
    const buffer = new ArrayBuffer(44 + audioData.byteLength);
    const view = new DataView(buffer);

    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + audioData.byteLength, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, 24000, true); // Sample rate
    view.setUint32(28, 24000 * 2, true); // Byte rate
    view.setUint16(32, 2, true); // Block align
    view.setUint16(34, 16, true); // Bits per sample
    writeString(36, 'data');
    view.setUint32(40, audioData.byteLength, true);

    // Copy PCM data
    const pcmData = new Uint8Array(audioData);
    const wavData = new Uint8Array(buffer);
    wavData.set(pcmData, 44);

    const blob = new Blob([buffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'narration.wav';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex items-center gap-4">
      <AnimatePresence mode="wait">
        {!isPlaying ? (
          <motion.button
            key="play"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={generateNarration}
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-3 bg-white text-black rounded-full font-semibold hover:bg-white/90 transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                Listen Narration
              </>
            )}
          </motion.button>
        ) : (
          <motion.button
            key="stop"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={stopNarration}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-full font-semibold hover:bg-red-700 transition-colors"
          >
            <Square className="w-5 h-5 fill-current" />
            Stop
          </motion.button>
        )}
      </AnimatePresence>

      {audioData && !isLoading && (
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={downloadAudio}
          className="p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors"
          title="Download Audio"
        >
          <Download className="w-5 h-5" />
        </motion.button>
      )}

      {isPlaying && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 text-white/60 text-sm"
        >
          <Volume2 className="w-4 h-4" />
          <span>Playing Narration...</span>
        </motion.div>
      )}
    </div>
  );
}
