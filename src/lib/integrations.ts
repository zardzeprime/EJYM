/**
 * Utilitários nativos mobile: feedback háptico, bipe esportivo metálico via Web Audio API e agenda (.ics).
 */
export const SPRING_NATIVE = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
};

export function triggerHaptic(pattern: number | number[] = 14): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Dispositivo sem suporte a vibração
  }
}

/**
 * Bipe duplo metálico/esportivo via Web Audio API ao zerar o cronômetro de descanso.
 * Funciona 100% offline sem nenhum arquivo MP3 externo.
 */
export function playRestCompleteBeep(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const pulses = [
      { start: 0, freq: 1046.5, harmonic: 2093, dur: 0.14 },
      { start: 0.19, freq: 1318.5, harmonic: 2637, dur: 0.22 },
    ];

    for (const p of pulses) {
      const oscMain = ctx.createOscillator();
      const oscMetal = ctx.createOscillator();
      const gain = ctx.createGain();

      oscMain.type = 'triangle';
      oscMain.frequency.setValueAtTime(p.freq, now + p.start);

      oscMetal.type = 'sine';
      oscMetal.frequency.setValueAtTime(p.harmonic, now + p.start);

      gain.gain.setValueAtTime(0.0001, now + p.start);
      gain.gain.exponentialRampToValueAtTime(0.22, now + p.start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.start + p.dur);

      oscMain.connect(gain);
      oscMetal.connect(gain);
      gain.connect(ctx.destination);

      oscMain.start(now + p.start);
      oscMetal.start(now + p.start);
      oscMain.stop(now + p.start + p.dur + 0.02);
      oscMetal.stop(now + p.start + p.dur + 0.02);
    }

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 600);
  } catch {
    // Áudio bloqueado antes de interação do usuário
  }
}

function formatIcsUtc(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return [
    date.getUTCFullYear(),
    pad(date.getUTCMonth() + 1),
    pad(date.getUTCDate()),
    'T',
    pad(date.getUTCHours()),
    pad(date.getUTCMinutes()),
    pad(date.getUTCSeconds()),
    'Z',
  ].join('');
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

export function downloadCalendarReminder(params: {
  title: string;
  description: string;
  durationMinutes?: number;
}): void {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  start.setHours(9, 0, 0, 0);

  const end = new Date(start.getTime() + (params.durationMinutes ?? 45) * 60_000);
  const uid = `ejym-ej-${Date.now()}@ejconsultorias.vercel.app`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EJYM by EJ Consultoria//PT-BR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatIcsUtc(new Date())}`,
    `DTSTART:${formatIcsUtc(start)}`,
    `DTEND:${formatIcsUtc(end)}`,
    `SUMMARY:${escapeIcsText(params.title)}`,
    `DESCRIPTION:${escapeIcsText(params.description)}`,
    'LOCATION:EJYM by EJ Consultoria',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'ejym-ej-consultoria.ics';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
