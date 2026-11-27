/**
 * Configuração centralizada de contato — EJ Consultoria
 *
 * Substitua WHATSAPP_PHONE pelo número oficial no formato DDI + DDD + Número
 * (apenas dígitos, sem "+" ou espaços). Exemplo Brasil: "5575999999999"
 */
export const WHATSAPP_PHONE = '5575999999999';

export function buildWhatsAppUrl(message: string): string {
  const cleanPhone = WHATSAPP_PHONE.replace(/\D/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export type ConsultationCategoryId =
  | 'personal_trainer'
  | 'consultoria_treino'
  | 'educacao_corporal'
  | 'engenharia_ia_web'
  | 'suporte_rotina';

export interface ConsultationChannel {
  id: ConsultationCategoryId;
  code: string;
  pillar: 'Treino & Performance' | 'Tecnologia & IA' | 'Acompanhamento';
  title: string;
  subtitle: string;
  badge: string;
  defaultMessage: (clientName?: string) => string;
}

export const CONSULTATION_CHANNELS: ConsultationChannel[] = [
  {
    id: 'personal_trainer',
    code: '01',
    pillar: 'Treino & Performance',
    title: 'Personal Trainer',
    subtitle: 'Ajuste biomecânico presencial/híbrido e acompanhamento individual.',
    badge: '1:1 Direto',
    defaultMessage: (name) =>
      `Olá Esdras! ${name ? `Aqui é ${name}, ` : ''}estou falando pelo app EJ Consultoria. Quero alinhar sobre acompanhamento de Personal Trainer e horários disponíveis.`,
  },
  {
    id: 'consultoria_treino',
    code: '02',
    pillar: 'Treino & Performance',
    title: 'Revisão de Ficha & Periodização',
    subtitle: 'Atualizar cargas, trocar exercício ou iniciar novo mesociclo.',
    badge: 'Planilha Ativa',
    defaultMessage: (name) =>
      `Olá Esdras! ${name ? `Sou ${name}, ` : ''}vim pelo app EJ Consultoria e gostaria de solicitar uma revisão da minha periodização e progressão de cargas.`,
  },
  {
    id: 'educacao_corporal',
    code: '03',
    pillar: 'Acompanhamento',
    title: 'Análise de Execução & Biomecânica',
    subtitle: 'Enviar vídeo de exercício para correção técnica e feedback prático.',
    badge: 'Feedback Vídeo',
    defaultMessage: (name) =>
      `Olá Esdras! ${name ? `Aqui é ${name}. ` : ''}Pelo app EJ Consultoria, quero enviar um vídeo de execução para receber sua análise biomecânica.`,
  },
  {
    id: 'engenharia_ia_web',
    code: '04',
    pillar: 'Tecnologia & IA',
    title: 'Engenharia de IA & Desenvolvimento Web',
    subtitle: 'Escopo de aplicativos, sites de alta performance e automações com IA.',
    badge: 'Tech & IA',
    defaultMessage: (name) =>
      `Olá Esdras! ${name ? `Aqui é ${name}, ` : ''}vim pelo app EJ Consultoria e tenho interesse em um projeto de Engenharia de IA / Desenvolvimento Web sob medida.`,
  },
  {
    id: 'suporte_rotina',
    code: '05',
    pillar: 'Acompanhamento',
    title: 'Suporte Direto & Rotina',
    subtitle: 'Dúvidas rápidas de recuperação, sono, constância ou conta do app.',
    badge: 'Suporte VIP',
    defaultMessage: (name) =>
      `Olá Esdras! ${name ? `Aqui é ${name}. ` : ''}Preciso de um suporte rápido sobre minha rotina e acompanhamento no app EJ Consultoria.`,
  },
];

export function getChannelById(id: ConsultationCategoryId): ConsultationChannel {
  return (
    CONSULTATION_CHANNELS.find((channel) => channel.id === id) ??
    CONSULTATION_CHANNELS[0]
  );
}
