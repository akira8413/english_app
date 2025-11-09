import * as Speech from 'expo-speech';
import { TIMING } from '@/lib/constants';

export function useSpeech() {
  const speak = async (text: string, language: string = 'en-US') => {
    try {
      await Speech.speak(text, {
        language,
        pitch: 1.0,
        rate: TIMING.SPEECH_RATE,
      });
    } catch (error) {
      console.error('Speech error:', error);
    }
  };

  const stop = () => {
    Speech.stop();
  };

  const isSpeaking = async () => {
    return await Speech.isSpeakingAsync();
  };

  return { speak, stop, isSpeaking };
}
