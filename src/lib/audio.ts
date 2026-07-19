let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    sharedAudioCtx = new AudioContextClass();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

/**
 * Toca um som de notificação agradável ("chime" de sucesso) usando a Web Audio API.
 * Não depende de arquivos externos, funcionando 100% offline e de forma leve.
 */
export function playSuccessSound() {
  if (typeof window === "undefined") return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    // Primeira nota (G5 - 783.99 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(783.99, ctx.currentTime);
    
    gain1.gain.setValueAtTime(0, ctx.currentTime);
    gain1.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.04);
    gain1.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);

    // Segunda nota (C6 - 1046.50 Hz, toca um pouco depois)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(1046.50, ctx.currentTime + 0.08);
    
    gain2.gain.setValueAtTime(0, ctx.currentTime + 0.08);
    gain2.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.12);
    gain2.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);

    // Inicia e para os osciladores nos tempos definidos
    osc1.start(ctx.currentTime);
    osc1.stop(ctx.currentTime + 0.35);

    osc2.start(ctx.currentTime + 0.08);
    osc2.stop(ctx.currentTime + 0.5);

    // Desconecta os nós após o término do som para liberar memória
    setTimeout(() => {
      try {
        osc1.disconnect();
        gain1.disconnect();
        osc2.disconnect();
        gain2.disconnect();
      } catch (e) {
        // Ignora caso já estejam desconectados
      }
    }, 600);

  } catch (error) {
    console.warn("Falha ao reproduzir o som de notificação (Web Audio API):", error);
  }
}
