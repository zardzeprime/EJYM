import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookmarkPlus,
  Bot,
  Check,
  Copy,
  Cpu,
  Dumbbell,
  Layers,
  Loader2,
  SendHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SpotlightCard } from '../SpotlightCard.tsx';
import { buildWhatsAppUrl } from '../../config/contact.ts';
import type {
  AiAssistantMode,
  AiChatMessage,
  UserProfile,
  WorkoutDivision,
} from '../../types/app.ts';
import { triggerHaptic } from '../../lib/integrations.ts';

interface AiHubTabProps {
  profile: UserProfile;
  activeDivision: WorkoutDivision | undefined;
  messages: AiChatMessage[];
  activeMode: AiAssistantMode;
  isSending: boolean;
  geminiOnline: boolean;
  onModeChange: (mode: AiAssistantMode) => void;
  onSendMessage: (prompt: string, mode: AiAssistantMode) => Promise<void>;
  onSaveRoteiro: (titulo: string, categoria: string, conteudo: string) => Promise<void>;
  onClearChat: () => void;
  onTrackWhatsAppLead: (category: 'consultoria_treino' | 'engenharia_ia_web', summary: string) => void;
}

const QUICK_PROMPTS: Record<Exclude<AiAssistantMode, 'escopo'>, string[]> = {
  treino: [
    'Como progredir carga com segurança no meu treino atual?',
    'Sinto desconforto no ombro no supino inclinado, como ajustar?',
    'Qual melhor descanso entre séries para hipertrofia?',
    'Como organizar 4 treinos na semana sem perder volume?',
  ],
  engenharia_ia: [
    'Simule o escopo de um app Android + Web com IA Gemini',
    'Como estruturar um agente de IA para atendimento WhatsApp?',
    'Arquitetura ideal com React, Supabase PostgreSQL e Capacitor',
    'Quanto tempo leva um MVP de plataforma web sob medida?',
  ],
};

function FormattedMessage({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-[#D1D5DB]">
      {lines.map((line, idx) => {
        if (!line.trim()) return <div key={idx} className="h-1" />;
        const segments = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={idx}>
            {segments.map((seg, sIdx) => {
              if (seg.startsWith('**') && seg.endsWith('**')) {
                return (
                  <strong key={sIdx} className="font-semibold text-white">
                    {seg.slice(2, -2)}
                  </strong>
                );
              }
              return <span key={sIdx}>{seg}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

export function AiHubTab({
  profile,
  activeDivision,
  messages,
  activeMode,
  isSending,
  geminiOnline,
  onModeChange,
  onSendMessage,
  onSaveRoteiro,
  onClearChat,
  onTrackWhatsAppLead,
}: AiHubTabProps) {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Estado do Simulador Rápido de Escopo
  const [scopeTrack, setScopeTrack] = useState<'tech' | 'fitness'>('tech');
  const [scopeGoal, setScopeGoal] = useState('App Mobile + Painel Web com IA');
  const [scopeHorizon, setScopeHorizon] = useState('MVP em 2–4 semanas');
  const [scopeDetail, setScopeDetail] = useState('');

  useEffect(() => {
    if (activeMode !== 'escopo') {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, isSending, activeMode]);

  const handleSubmit = async () => {
    const clean = input.trim();
    if (!clean || isSending) return;
    triggerHaptic(12);
    setInput('');
    await onSendMessage(clean, activeMode);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const scopePreviewMessage =
    scopeTrack === 'tech'
      ? `Olá Esdras! Sou ${profile.displayName} (App EJ Consultoria).\nSimulação de Escopo Tech:\n• Solução: ${scopeGoal}\n• Prazo alvo: ${scopeHorizon}${scopeDetail.trim() ? `\n• Detalhes: ${scopeDetail.trim()}` : ''}\nQuero validar arquitetura e orçamento.`
      : `Olá Esdras! Sou ${profile.displayName} (App EJ Consultoria).\nDiagnóstico de Periodização:\n• Foco: ${scopeGoal}\n• Frequência/Prazo: ${scopeHorizon}${scopeDetail.trim() ? `\n• Detalhes: ${scopeDetail.trim()}` : ''}\nQuero calibrar minha ficha de treino.`;

  return (
    <div className="flex flex-col space-y-3.5 pb-8">
      {/* Cabeçalho compacto */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[#9CA3AF]">
            Hub Tecnológico · Gemini API
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
            Assistente &amp; Soluções IA
          </h1>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#26262E] bg-[#121216] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] text-[#D1D5DB]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              geminiOnline ? 'bg-[#DC2626]' : 'bg-[#9CA3AF]'
            }`}
          />
          {geminiOnline ? 'Gemini Live' : 'Híbrido'}
        </span>
      </div>

      {/* Seletor de Especialista / Modo */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[#26262E] bg-[#121216] p-1">
        {[
          { id: 'treino' as const, label: 'Treino & Bio', icon: Dumbbell },
          { id: 'engenharia_ia' as const, label: 'IA & Web', icon: Cpu },
          { id: 'escopo' as const, label: 'Simulador', icon: Layers },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                triggerHaptic(8);
                onModeChange(tab.id);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold transition-all ${
                active
                  ? 'border border-[#DC2626]/60 bg-[#991B1B]/25 text-white'
                  : 'border border-transparent text-[#9CA3AF]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeMode === 'escopo' ? (
        /* Simulador Rápido de Escopo (IA/Web ou Periodização) */
        <SpotlightCard accent="crimson" className="space-y-4 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#DC2626]">
                Diagnóstico Estruturado
              </p>
              <h2 className="mt-0.5 font-[family-name:var(--font-display)] text-base font-bold text-white">
                Simulador de Escopo Rápido
              </h2>
            </div>
            <Sparkles className="h-5 w-5 text-[#D1D5DB]" />
          </div>

          {/* Escolha de vertente */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setScopeTrack('tech');
                setScopeGoal('App Mobile + Painel Web com IA');
                setScopeHorizon('MVP em 2–4 semanas');
              }}
              className={`rounded-xl border p-3 text-left transition-colors ${
                scopeTrack === 'tech'
                  ? 'border-[#DC2626]/70 bg-[#991B1B]/20 text-white'
                  : 'border-[#26262E] bg-[#0A0A0C] text-[#9CA3AF]'
              }`}
            >
              <Cpu className="h-4 w-4 text-[#DC2626]" />
              <div className="mt-2 text-xs font-bold text-white">
                Engenharia IA &amp; Web
              </div>
              <div className="text-[10px] text-[#9CA3AF]">
                Apps, Sites, Agentes IA
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setScopeTrack('fitness');
                setScopeGoal('Hipertrofia + Correção Biomecânica');
                setScopeHorizon('4–5x por semana');
              }}
              className={`rounded-xl border p-3 text-left transition-colors ${
                scopeTrack === 'fitness'
                  ? 'border-[#DC2626]/70 bg-[#991B1B]/20 text-white'
                  : 'border-[#26262E] bg-[#0A0A0C] text-[#9CA3AF]'
              }`}
            >
              <Dumbbell className="h-4 w-4 text-[#DC2626]" />
              <div className="mt-2 text-xs font-bold text-white">
                Treino &amp; Periodização
              </div>
              <div className="text-[10px] text-[#9CA3AF]">
                Ficha sob medida &amp; cargas
              </div>
            </button>
          </div>

          {/* Opções de objetivo */}
          <div>
            <p className="mb-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#9CA3AF]">
              1. Objetivo principal
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(scopeTrack === 'tech'
                ? [
                    'App Mobile + Painel Web com IA',
                    'Automação & Agente Gemini',
                    'Site/Plataforma Premium + Supabase DB',
                    'Dashboard Operacional Sob Medida',
                  ]
                : [
                    'Hipertrofia + Correção Biomecânica',
                    'Emagrecimento preservando força',
                    'Periodização Avançada ABC/ABCD',
                    'Retorno seguro sem dores articulares',
                  ]
              ).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setScopeGoal(option)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] transition-colors ${
                    scopeGoal === option
                      ? 'border-[#DC2626]/75 bg-[#991B1B]/25 text-white'
                      : 'border-[#26262E] bg-[#0A0A0C] text-[#D1D5DB]'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Prazo / Ritmo */}
          <div>
            <p className="mb-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#9CA3AF]">
              2. {scopeTrack === 'tech' ? 'Janela de entrega' : 'Disponibilidade semanal'}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {(scopeTrack === 'tech'
                ? ['MVP em 2–4 semanas', 'Projeto Completo (30–60 dias)']
                : ['3–4x por semana', '4–5x por semana']
              ).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setScopeHorizon(opt)}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                    scopeHorizon === opt
                      ? 'border-[#DC2626]/75 bg-[#991B1B]/25 text-white'
                      : 'border-[#26262E] bg-[#0A0A0C] text-[#9CA3AF]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Detalhe adicional */}
          <div>
            <label
              htmlFor="scope-detail"
              className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#9CA3AF]"
            >
              3. Detalhe técnico ou restrição (opcional)
            </label>
            <input
              id="scope-detail"
              type="text"
              value={scopeDetail}
              onChange={(e) => setScopeDetail(e.target.value)}
              placeholder={
                scopeTrack === 'tech'
                  ? 'Ex.: Integração WhatsApp + banco Supabase + login'
                  : 'Ex.: Treino em casa ou academia com 50min/dia'
              }
              className="mt-1.5 w-full rounded-xl border border-[#26262E] bg-[#0A0A0C] px-3 py-2.5 text-sm text-white placeholder:text-[#9CA3AF]/60 focus:border-[#DC2626]/70 focus:outline-none"
            />
          </div>

          {/* Ações */}
          <div className="grid grid-cols-1 gap-2 pt-1">
            <button
              type="button"
              disabled={isSending}
              onClick={() => {
                const targetMode: AiAssistantMode =
                  scopeTrack === 'tech' ? 'engenharia_ia' : 'treino';
                onModeChange(targetMode);
                void onSendMessage(
                  `Gere um plano técnico objetivo para: ${scopeGoal}. Ritmo/Prazo: ${scopeHorizon}.${
                    scopeDetail.trim() ? ` Detalhes: ${scopeDetail.trim()}` : ''
                  }`,
                  targetMode
                );
              }}
              className="btn-metallic-primary flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold"
            >
              <Sparkles className="h-4 w-4" />
              Gerar Arquitetura com Gemini IA
            </button>

            <a
              href={buildWhatsAppUrl(scopePreviewMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                onTrackWhatsAppLead(
                  scopeTrack === 'tech' ? 'engenharia_ia_web' : 'consultoria_treino',
                  `${scopeGoal} | ${scopeHorizon}`
                )
              }
              className="btn-metallic-secondary flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold"
            >
              Validar Escopo Direto no WhatsApp
              <ArrowUpRight className="h-3.5 w-3.5 text-[#DC2626]" />
            </a>
          </div>
        </SpotlightCard>
      ) : (
        /* Interface de Chat Gemini */
        <>
          {/* Contexto ativo + Atalhos rápidos */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[#9CA3AF]">
              <span className="truncate">
                {activeMode === 'treino' && activeDivision
                  ? `Contexto: Treino ${activeDivision.code} (${activeDivision.title})`
                  : 'Especialista em Arquitetura Web, Apps & IA'}
              </span>
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={onClearChat}
                  className="inline-flex shrink-0 items-center gap-1 text-[10px] text-[#9CA3AF] hover:text-white"
                >
                  <Trash2 className="h-3 w-3" />
                  Limpar
                </button>
              )}
            </div>

            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {QUICK_PROMPTS[activeMode].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isSending}
                  onClick={() => {
                    triggerHaptic(10);
                    void onSendMessage(prompt, activeMode);
                  }}
                  className="shrink-0 rounded-xl border border-[#26262E] bg-[#121216] px-3 py-2 text-[11px] text-[#D1D5DB] transition-colors hover:border-[#DC2626]/60 hover:text-white active:scale-95"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Stream de Mensagens */}
          <div className="space-y-3">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-3.5 py-3 ${
                      isUser
                        ? 'border border-white/15 bg-gradient-to-br from-[#23232D] to-[#16161C] text-xs text-white'
                        : 'glass-surface relative border-l-2 border-l-[#DC2626]'
                    }`}
                  >
                    {!isUser && (
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#D1D5DB]">
                          <Bot className="h-3.5 w-3.5 text-[#DC2626]" />
                          EJ IA ·{' '}
                          {msg.provider === 'offline-advisor' ? 'Advisor' : 'Gemini'}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 text-[10px] text-[#9CA3AF] hover:text-white"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-white" />
                              Copiado
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copiar
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {isUser ? (
                      <p className="text-xs leading-relaxed text-white">
                        {msg.content}
                      </p>
                    ) : (
                      <FormattedMessage content={msg.content} />
                    )}

                    {!isUser && msg.id !== 'ai-welcome-1' && (
                      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#26262E]/70 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            triggerHaptic(10);
                            const titleLine =
                              msg.content
                                .split('\n')[0]
                                ?.replace(/\*\*/g, '')
                                .trim()
                                .slice(0, 56) || 'Roteiro Hub IA · EGYM';
                            void onSaveRoteiro(
                              titleLine,
                              msg.mode === 'engenharia_ia' ? 'ia_web' : 'treino',
                              msg.content
                            );
                          }}
                          className="inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[10px] text-[#D1D5DB] hover:text-white"
                        >
                          <BookmarkPlus className="h-3 w-3 text-[#DC2626]" />
                          Salvar Roteiro
                        </button>

                        <a
                          href={buildWhatsAppUrl(
                            `Olá Esdras! Estava usando o Hub IA no EGYM (by EJ Consultoria) e quero aprofundar este ponto:\n\n${msg.content.slice(0, 380)}`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            onTrackWhatsAppLead(
                              msg.mode === 'engenharia_ia'
                                ? 'engenharia_ia_web'
                                : 'consultoria_treino',
                              msg.content.slice(0, 180)
                            )
                          }
                          className="inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[10px] text-[#D1D5DB] hover:text-white"
                        >
                          Enviar ao WhatsApp
                          <ArrowUpRight className="h-3 w-3 text-[#DC2626]" />
                        </a>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}

            {isSending && (
              <div className="flex items-start">
                <div className="glass-surface inline-flex items-center gap-2 rounded-2xl border-l-2 border-l-[#DC2626] px-3.5 py-2.5 text-xs text-[#D1D5DB]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#DC2626]" />
                  Processando resposta...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Barra de Input do Chat */}
          <div className="glass-surface sticky bottom-2 z-20 flex items-center gap-2 rounded-2xl p-2 shadow-[0_12px_30px_rgba(0,0,0,0.65)]">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSubmit();
                }
              }}
              placeholder={
                activeMode === 'treino'
                  ? 'Pergunte sobre exercício, carga ou descanso...'
                  : 'Descreva seu projeto Web, App ou IA...'
              }
              maxLength={600}
              className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-sm text-white placeholder:text-[#9CA3AF]/65 focus:outline-none"
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              disabled={!input.trim() || isSending}
              onClick={() => void handleSubmit()}
              aria-label="Enviar mensagem"
              className="btn-crimson-accent flex h-10 w-10 shrink-0 items-center justify-center rounded-xl disabled:opacity-40"
            >
              <SendHorizontal className="h-4 w-4" />
            </motion.button>
          </div>
        </>
      )}
    </div>
  );
}
