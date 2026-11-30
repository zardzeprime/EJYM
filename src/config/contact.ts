/**
 * Configuração centralizada de contato — EJ Consultoria / EJYM
 * Fundada por Esdras Oliveira — Educação Física & Integração Real entre Mente e Corpo.
 *
 * Substitua WHATSAPP_PHONE pelo número oficial no formato DDI + DDD + Número (somente dígitos).
 */
export const WHATSAPP_PHONE = '5575999999999';

export const EJYM_APK_FILENAME = 'EJYM.apk';

export const EJYM_APK_DOWNLOAD_URL =
  (typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_APK_DOWNLOAD_URL?.trim()) ||
  'https://tgmuzjcgrjduhcvujcoh.supabase.co/storage/v1/object/public/app-releases/EJYM.apk';

export const EJ_MANIFESTO =
  'Não transformamos só o seu corpo, transformamos a sua visão sobre ele.';

export function buildWhatsAppUrl(message: string, targetPhone?: string): string {
  const cleanPhone = (targetPhone || WHATSAPP_PHONE).replace(/\D/g, '');
  const withDdi =
    cleanPhone.length === 10 || cleanPhone.length === 11
      ? `55${cleanPhone}`
      : cleanPhone;
  return `https://wa.me/${withDdi}?text=${encodeURIComponent(message)}`;
}

export function formatBrazilianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').replace(/^55/, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `+55 (${digits}`;
  if (digits.length <= 7) return `+55 (${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `+55 (${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function normalizeBrazilianPhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('55') && digits.length >= 12) return digits.slice(0, 13);
  return `55${digits.slice(0, 11)}`;
}

export type ConsultationCategoryId =
  | 'personal_trainer'
  | 'consultoria_treino'
  | 'educacao_corporal'
  | 'direcionamento_rotina';

export interface ConsultationChannel {
  id: ConsultationCategoryId;
  code: string;
  pillar: 'Corpo & Treino' | 'Mente & Conhecimento';
  title: string;
  subtitle: string;
  badge: string;
  defaultMessage: (clientName?: string, goal?: string) => string;
}

export const CONSULTATION_CHANNELS: ConsultationChannel[] = [
  {
    id: 'personal_trainer',
    code: '01',
    pillar: 'Corpo & Treino',
    title: 'Personal Trainer',
    subtitle:
      'Acompanhamento individual presencial ou híbrido focado em hipertrofia, emagrecimento sustentável, força e correção biomecânica.',
    badge: 'Presencial / Híbrido',
    defaultMessage: (name, goal) =>
      `Olá Esdras! ${name ? `Aqui é ${name}, ` : ''}estou falando pelo app EJYM (EJ Consultoria). Tenho interesse no acompanhamento como Personal Trainer${goal ? ` com foco em ${goal}` : ''}. Como funciona a disponibilidade?`,
  },
  {
    id: 'consultoria_treino',
    code: '02',
    pillar: 'Corpo & Treino',
    title: 'Consultoria de Treino & Periodização',
    subtitle:
      'Planejamento científico sob medida com controle de volume, intensidade e progressão de cargas.',
    badge: 'Planilha Sob Medida',
    defaultMessage: (name, goal) =>
      `Olá Esdras! ${name ? `Sou ${name}, ` : ''}vim pelo app EJYM e quero contratar a Consultoria de Treino & Periodização personalizada${goal ? ` (objetivo: ${goal})` : ''}.`,
  },
  {
    id: 'educacao_corporal',
    code: '03',
    pillar: 'Mente & Conhecimento',
    title: 'Educação Corporal & Biomecânica',
    subtitle:
      'Ensino prático sobre anatomia aplicada, execução consciente, análise de vídeos e autonomia no treino.',
    badge: 'Análise Técnica',
    defaultMessage: (name) =>
      `Olá Esdras! ${name ? `Aqui é ${name}. ` : ''}Pelo app EJYM, quero enviar um vídeo de execução para receber sua análise biomecânica e evoluir minha técnica.`,
  },
  {
    id: 'direcionamento_rotina',
    code: '04',
    pillar: 'Mente & Conhecimento',
    title: 'Direcionamento, Dicas & Rotina',
    subtitle:
      'Construção de hábitos, organização da rotina semanal, recuperação muscular e suporte direto.',
    badge: 'Suporte Direto',
    defaultMessage: (name, goal) =>
      `Olá Esdras! ${name ? `Aqui é ${name}. ` : ''}Busco direcionamento prático pelo app EJYM para organizar minha rotina de treinos, recuperação e constância${goal ? ` (${goal})` : ''}.`,
  },
];

export function getChannelById(id: ConsultationCategoryId): ConsultationChannel {
  return (
    CONSULTATION_CHANNELS.find((channel) => channel.id === id) ??
    CONSULTATION_CHANNELS[0]
  );
}
