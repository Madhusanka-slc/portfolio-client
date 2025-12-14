// ============================================================================
// FILE 2: src/services/voiceService.js
// ============================================================================
/**
 * voiceService.js
 * ------------------------------------------------------------------
 * Handles all Text-to-Speech (TTS) playback and Deepgram token management.
 */

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

export const voiceService = {
  currentAudio: null,

  // Get Deepgram token from server (if you have this endpoint)
  async getToken() {
    try {
      const response = await fetch(`${BACKEND_URL}/api/deepgram`);
      if (response.ok) {
        const data = await response.json();
        return data.token;
      }
    } catch (error) {
      console.log("Server token fetch failed:", error);
    }
    // Fallback to client-side key
    return import.meta.env.VITE_DEEPGRAM_KEY;
  },

  // Speak with Deepgram TTS (with browser fallback)
  async speak(text) {
    try {
      const key = await this.getToken();
      if (!key) return this.speakBrowser(text);

      const response = await fetch(
        `https://api.deepgram.com/v1/speak?model=aura-orpheus-en`,
        {
          method: "POST",
          headers: {
            Authorization: `Token ${key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ text }),
        }
      );

      if (!response.ok) return this.speakBrowser(text);

      const audioBlob = await response.blob();
      await this.playAudio(audioBlob);
    } catch (error) {
      console.log("Deepgram failed, using browser TTS:", error);
      return this.speakBrowser(text);
    }
  },

  // Play audio blob
  async playAudio(audioBlob) {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      this.currentAudio = audio;

      audio.onended = () => {
        this.currentAudio = null;
        resolve();
      };

      audio.onerror = (error) => {
        this.currentAudio = null;
        reject(error);
      };

      const audioUrl = URL.createObjectURL(audioBlob);
      audio.src = audioUrl;
      audio.play().catch(reject);

      audio.addEventListener("ended", () => {
        setTimeout(() => URL.revokeObjectURL(audioUrl), 2000);
      }, { once: true });
    });
  },

  // Browser TTS fallback
  speakBrowser(text) {
    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = resolve;
      speechSynthesis.speak(utterance);
    });
  },

  // Cancel any speech
  cancel() {
    speechSynthesis.cancel();
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.src = "";
      this.currentAudio = null;
    }
  },
};