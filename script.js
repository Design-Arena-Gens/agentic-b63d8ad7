const line = "A is for Apple, red and sweet, Crunchy and juicy ? a tasty treat!";
const playBtn = document.getElementById('playBtn');
const replayBtn = document.getElementById('replayBtn');
const scene = document.querySelector('.scene');
const yearEl = document.getElementById('year');

if (yearEl) yearEl.textContent = new Date().getFullYear();

let speaking = false;
let utterance = null;

function ensureVoicesReady() {
  return new Promise(resolve => {
    const voices = window.speechSynthesis?.getVoices?.() || [];
    if (voices.length) return resolve(voices);
    const onVoices = () => {
      const v = window.speechSynthesis.getVoices();
      window.speechSynthesis.removeEventListener('voiceschanged', onVoices);
      resolve(v);
    };
    if (window.speechSynthesis) {
      window.speechSynthesis.addEventListener('voiceschanged', onVoices);
      // Fallback resolve after a short delay
      setTimeout(() => resolve(window.speechSynthesis.getVoices() || []), 1200);
    } else {
      resolve([]);
    }
  });
}

function pickChildlikeVoice(voices) {
  if (!voices || !voices.length) return null;
  const preferredNames = [/child/i, /kid/i, /junior/i, /boy/i, /girl/i];
  for (const pat of preferredNames) {
    const m = voices.find(v => pat.test(v.name));
    if (m) return m;
  }
  // Next: try common pleasant English voices
  const fallbackOrder = [
    /Google US English/i,
    /Google UK English Female/i,
    /Samantha/i,
    /Victoria/i,
    /Karen/i,
    /Alloy/i, /Nova/i, /Aria/i
  ];
  for (const pat of fallbackOrder) {
    const m = voices.find(v => pat.test(v.name));
    if (m) return m;
  }
  // Last resort: first English voice
  const en = voices.find(v => /^en[-_]/i.test(v.lang));
  return en || voices[0] || null;
}

async function speakLine() {
  if (!('speechSynthesis' in window)) {
    // Fallback: no TTS available
    scene.classList.add('speaking');
    setTimeout(() => scene.classList.remove('speaking'), 4000);
    replayBtn.hidden = false;
    return;
  }

  // Cancel ongoing speech if any
  if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
    window.speechSynthesis.cancel();
  }

  const voices = await ensureVoicesReady();
  const voice = pickChildlikeVoice(voices);

  utterance = new SpeechSynthesisUtterance(line);
  if (voice) utterance.voice = voice;
  // Child-like tuning
  utterance.pitch = 1.35; // brighter
  utterance.rate = 0.95;  // clear, not too fast
  utterance.volume = 1.0;

  utterance.onstart = () => {
    speaking = true;
    scene.classList.add('speaking');
    playBtn.disabled = true;
    replayBtn.hidden = true;
  };

  utterance.onend = () => {
    speaking = false;
    scene.classList.remove('speaking');
    playBtn.disabled = false;
    replayBtn.hidden = false;
  };

  utterance.onerror = () => {
    speaking = false;
    scene.classList.remove('speaking');
    playBtn.disabled = false;
    replayBtn.hidden = false;
  };

  window.speechSynthesis.speak(utterance);
}

function init() {
  playBtn?.addEventListener('click', () => {
    speakLine();
  });
  replayBtn?.addEventListener('click', () => {
    speakLine();
  });
  // Accessibility: allow Enter/Space on scene to play
  scene?.addEventListener('click', (e) => {
    const target = e.target;
    if (target.closest && (target.closest('#playBtn') || target.closest('#replayBtn'))) return;
    if (!speaking && playBtn && !playBtn.disabled && replayBtn.hidden) speakLine();
  });
}

document.addEventListener('DOMContentLoaded', init);
