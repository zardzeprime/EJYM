import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CalendarDays,
  Check,
  Clock,
  Droplets,
  Flame,
  Sparkles,
  Target,
  Utensils,
} from 'lucide-react';
import { LogoEJ } from '../LogoEJ.tsx';
import { SPRING_NATIVE, triggerHaptic } from '../../lib/integrations.ts';
import type { DiagnosticOnboarding } from '../../types/app.ts';

interface DiagnosticOnboardingScreenProps {
  studentName: string;
  initialValues?: DiagnosticOnboarding | null;
  isRedo?: boolean;
  onCancel?: () => void;
  onComplete: (diagnostic: DiagnosticOnboarding) => Promise<void>;
}

const TOTAL_STEPS = 6;

const DURATION_OPTIONS = [
  '30–40 min',
  '45–60 min',
  '60–75 min',
  '75+ min',
];

const HYDRATION_OPTIONS = [
  {
    value: 'Baixa (< 1 L/dia)',
    title: 'Quase não lembro (< 1 L/dia)',
    desc: 'Passo horas sem beber água e só lembro quando sinto muita sede.',
  },
  {
    value: 'Moderada (1 L a 2 L/dia)',
    title: 'Razoável (1 L a 2 L/dia)',
    desc: 'Bebo nos treinos e refeições, mas ainda abaixo da meta ideal.',
  },
  {
    value: 'Boa (2 L a 3 L/dia)',
    title: 'Boa (2 L a 3 L/dia)',
    desc: 'Mantenho uma garrafa por perto na maior parte do dia.',
  },
  {
    value: 'Excelente (3 L+/dia)',
    title: 'Excelente (3 L+ todos os dias)',
    desc: 'Acompanho minha hidratação diariamente com constância.',
  },
];

const NUTRITION_OPTIONS = [
  {
    value: 'Desregulada',
    title: 'Desregulada / na correria',
    desc: 'Pulo refeições, como fora de hora e recorro muito a ultraprocessados.',
  },
  {
    value: 'Básica sem controle proteico',
    title: 'Básica, mas sem controle de proteína',
    desc: 'Como comida de verdade, mas ainda não sei se bato minha meta diária.',
  },
  {
    value: 'Equilibrada na maior parte da semana',
    title: 'Equilibrada na maior parte dos dias',
    desc: 'Boa rotina durante a semana, com pequenas oscilações no fim de semana.',
  },
  {
    value: 'Estruturada / com plano nutricional',
    title: 'Estruturada / plano nutricional ativo',
    desc: 'Já controlo refeições, calorias ou proteínas com regularidade.',
  },
];

const GOAL_OPTIONS = [
  {
    value: 'Hipertrofia',
    title: 'Hipertrofia',
    desc: 'Ganhar massa muscular, densidade e progressão de força.',
  },
  {
    value: 'Emagrecimento',
    title: 'Emagrecimento',
    desc: 'Reduzir gordura corporal de forma sustentável preservando músculos.',
  },
  {
    value: 'Recomposição Corporal',
    title: 'Recomposição Corporal',
    desc: 'Construir massa magra e definir o físico simultaneamente.',
  },
  {
    value: 'Condicionamento',
    title: 'Condicionamento & Saúde',
    desc: 'Mais energia, postura firme, mobilidade e autonomia nos treinos.',
  },
];

const MINDSET_OPTIONS = [
  {
    value: 'Sim — quero treinar com consciência e constância',
    title: 'Sim, completamente',
    desc: 'Entendo que transformar o corpo começa por alinhar a mente e respeitar a técnica.',
  },
  {
    value: 'Estou desenvolvendo essa mentalidade agora',
    title: 'Estou construindo essa mentalidade',
    desc: 'Quero aprender como meu corpo responde aos estímulos e deixar o automático para trás.',
  },
  {
    value: 'Preciso de direcionamento para alinhar mente e rotina',
    title: 'Preciso de direcionamento',
    desc: 'Quero orientação prática para organizar rotina, foco e constância.',
  },
];

const COMMITMENT_OPTIONS = [
  {
    value: '100% comprometido(a) — execução sem desculpas',
    title: '100% comprometido(a)',
    desc: 'Estou pronto(a) para mudar hábitos e construir uma nova versão de mim.',
  },
  {
    value: 'Pronto(a) para evoluir um passo por dia',
    title: 'Um passo consistente por dia',
    desc: 'Quero construir disciplina real sem atalhos, respeitando meu ritmo.',
  },
  {
    value: 'Quero transformar minha rotina com apoio da EJ',
    title: 'Quero acompanhamento próximo',
    desc: 'Estou decidido(a) a mudar e quero contar com a direção da EJ Consultoria.',
  },
];

export function DiagnosticOnboardingScreen({
  studentName,
  initialValues,
  isRedo = false,
  onCancel,
  onComplete,
}: DiagnosticOnboardingScreenProps) {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [saving, setSaving] = useState(false);

  const [frequenciaSemanal, setFrequenciaSemanal] = useState<number>(
    initialValues?.frequenciaSemanal ?? 4
  );
  const [tempoPorSessao, setTempoPorSessao] = useState<string>(
    initialValues?.tempoPorSessao ?? '45–60 min'
  );
  const [hidratacao, setHidratacao] = useState<string>(
    initialValues?.hidratacao ?? ''
  );
  const [alimentacao, setAlimentacao] = useState<string>(
    initialValues?.alimentacao ?? ''
  );
  const [objetivoFisico, setObjetivoFisico] = useState<string>(
    initialValues?.objetivoFisico ?? ''
  );
  const [conscienciaCorpoMente, setConscienciaCorpoMente] = useState<string>(
    initialValues?.conscienciaCorpoMente ?? ''
  );
  const [compromissoMudanca, setCompromissoMudanca] = useState<string>(
    initialValues?.compromissoMudanca ?? ''
  );

  const firstName = studentName.split(/\s+/)[0] || 'Atleta';

  const canContinue = (() => {
    switch (step) {
      case 1:
        return frequenciaSemanal >= 2 && Boolean(tempoPorSessao);
      case 2:
        return Boolean(hidratacao);
      case 3:
        return Boolean(alimentacao);
      case 4:
        return Boolean(objetivoFisico);
      case 5:
        return Boolean(conscienciaCorpoMente);
      case 6:
        return Boolean(compromissoMudanca);
      default:
        return false;
    }
  })();

  const handleNext = async () => {
    if (!canContinue || saving) return;
    triggerHaptic(12);
    if (step < TOTAL_STEPS) {
      setDirection(1);
      setStep((prev) => prev + 1);
      return;
    }

    setSaving(true);
    try {
      await onComplete({
        frequenciaSemanal,
        tempoPorSessao,
        hidratacao,
        alimentacao,
        objetivoFisico,
        conscienciaCorpoMente,
        compromissoMudanca,
        completedAt: new Date().toISOString(),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    triggerHaptic(8);
    if (step > 1) {
      setDirection(-1);
      setStep((prev) => prev - 1);
    } else if (onCancel) {
      onCancel();
    }
  };

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div
      className="relative flex min-h-[100dvh] w-full flex-col bg-[#09090B] text-[#FAFAFA]"
      style={{
        paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 1rem) + 0.5rem)',
        paddingBottom: 'calc(max(env(safe-area-inset-bottom, 0px), 2rem) + 1.5rem)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(64% 38% at 50% 0%, rgba(153, 27, 27, 0.16) 0%, #09090B 72%)',
        }}
      />

      <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full max-w-md flex-col px-5">
        {/* Topo com Voltar + Barra de Progresso */}
        <header className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            {step > 1 || onCancel ? (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#111115] px-3 py-1.5 text-xs font-medium text-[#FAFAFA] active:scale-95"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Voltar
              </button>
            ) : (
              <LogoEJ variant="header" />
            )}

            <span className="font-[family-name:var(--font-mono)] text-[11px] font-semibold tracking-wider text-[#A1A1AA]">
              Pergunta <strong className="text-white">{step}</strong> de {TOTAL_STEPS}
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#18181E]">
            <motion.div
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={SPRING_NATIVE}
              className="h-full rounded-full bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#FAFAFA]"
            />
          </div>
        </header>

        {/* Conteúdo da Pergunta Atual (1 por tela) */}
        <div className="flex flex-1 flex-col justify-center py-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: direction * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -24 }}
              transition={SPRING_NATIVE}
              className="space-y-5"
            >
              {/* PERGUNTA 1: FREQUÊNCIA SEMANAL & DURAÇÃO */}
              {step === 1 && (
                <>
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/45 bg-[#991B1B]/20 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-wider text-white">
                      <CalendarDays className="h-3 w-3 text-[#DC2626]" />
                      Rotina &amp; Frequência
                    </span>
                    <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-white">
                      {firstName}, quantas vezes na semana você consegue treinar?
                    </h1>
                    <p className="text-xs leading-relaxed text-[#A1A1AA]">
                      Escolha uma frequência realista para manter constância — ajustamos sua meta semanal automaticamente.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <span className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                        Dias por semana
                      </span>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {[2, 3, 4, 5, 6, 7].map((days) => {
                          const selected = frequenciaSemanal === days;
                          return (
                            <button
                              key={days}
                              type="button"
                              onClick={() => {
                                triggerHaptic(8);
                                setFrequenciaSemanal(days);
                              }}
                              className={`rounded-2xl border py-3.5 text-center transition-all active:scale-[0.97] ${
                                selected
                                  ? 'border-[#DC2626] bg-[#991B1B]/25 text-white shadow-[0_0_18px_rgba(220,38,38,0.22)]'
                                  : 'border-white/[0.08] bg-[#111115] text-[#A1A1AA]'
                              }`}
                            >
                              <span className="block font-[family-name:var(--font-display)] text-lg font-bold text-white">
                                {days}x
                              </span>
                              <span className="font-[family-name:var(--font-mono)] text-[10px]">
                                por semana
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <span className="flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                        <Clock className="h-3 w-3 text-[#DC2626]" />
                        Tempo disponível por treino
                      </span>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {DURATION_OPTIONS.map((dur) => {
                          const selected = tempoPorSessao === dur;
                          return (
                            <button
                              key={dur}
                              type="button"
                              onClick={() => {
                                triggerHaptic(8);
                                setTempoPorSessao(dur);
                              }}
                              className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all active:scale-[0.97] ${
                                selected
                                  ? 'border-[#DC2626] bg-[#991B1B]/25 text-white'
                                  : 'border-white/[0.08] bg-[#111115] text-[#A1A1AA]'
                              }`}
                            >
                              {dur}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* PERGUNTA 2: HIDRATAÇÃO */}
              {step === 2 && (
                <>
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/45 bg-[#991B1B]/20 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-wider text-white">
                      <Droplets className="h-3 w-3 text-[#DC2626]" />
                      Hidratação Diária
                    </span>
                    <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-white">
                      Você tem bebido bastante água todos os dias?
                    </h1>
                    <p className="text-xs leading-relaxed text-[#A1A1AA]">
                      A hidratação impacta diretamente sua força, recuperação muscular e disposição no treino.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {HYDRATION_OPTIONS.map((opt) => {
                      const selected = hidratacao === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            triggerHaptic(8);
                            setHidratacao(opt.value);
                          }}
                          className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-all active:scale-[0.985] ${
                            selected
                              ? 'border-[#DC2626] bg-[#991B1B]/22 text-white'
                              : 'border-white/[0.08] bg-[#111115] text-[#FAFAFA]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white">{opt.title}</p>
                            <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                              {opt.desc}
                            </p>
                          </div>
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? 'border-[#DC2626] bg-[#DC2626] text-white'
                                : 'border-white/20'
                            }`}
                          >
                            {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* PERGUNTA 3: ALIMENTAÇÃO */}
              {step === 3 && (
                <>
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/45 bg-[#991B1B]/20 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-wider text-white">
                      <Utensils className="h-3 w-3 text-[#DC2626]" />
                      Alimentação Atual
                    </span>
                    <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-white">
                      Como está a qualidade da sua alimentação hoje?
                    </h1>
                    <p className="text-xs leading-relaxed text-[#A1A1AA]">
                      Sem julgamentos — entender o ponto de partida ajuda a ajustar sua estratégia com precisão.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {NUTRITION_OPTIONS.map((opt) => {
                      const selected = alimentacao === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            triggerHaptic(8);
                            setAlimentacao(opt.value);
                          }}
                          className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-all active:scale-[0.985] ${
                            selected
                              ? 'border-[#DC2626] bg-[#991B1B]/22 text-white'
                              : 'border-white/[0.08] bg-[#111115] text-[#FAFAFA]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white">{opt.title}</p>
                            <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                              {opt.desc}
                            </p>
                          </div>
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? 'border-[#DC2626] bg-[#DC2626] text-white'
                                : 'border-white/20'
                            }`}
                          >
                            {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* PERGUNTA 4: OBJETIVO FÍSICO */}
              {step === 4 && (
                <>
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/45 bg-[#991B1B]/20 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-wider text-white">
                      <Target className="h-3 w-3 text-[#DC2626]" />
                      Objetivo Físico
                    </span>
                    <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-white">
                      Qual é o seu principal objetivo físico?
                    </h1>
                    <p className="text-xs leading-relaxed text-[#A1A1AA]">
                      Esse foco aparecerá no seu painel inicial e orientará suas calculadoras e treinos.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {GOAL_OPTIONS.map((opt) => {
                      const selected = objetivoFisico === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            triggerHaptic(8);
                            setObjetivoFisico(opt.value);
                          }}
                          className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-all active:scale-[0.985] ${
                            selected
                              ? 'border-[#DC2626] bg-[#991B1B]/22 text-white'
                              : 'border-white/[0.08] bg-[#111115] text-[#FAFAFA]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white">{opt.title}</p>
                            <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                              {opt.desc}
                            </p>
                          </div>
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? 'border-[#DC2626] bg-[#DC2626] text-white'
                                : 'border-white/20'
                            }`}
                          >
                            {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* PERGUNTA 5: CONSCIÊNCIA CORPO & MENTE */}
              {step === 5 && (
                <>
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/45 bg-[#991B1B]/20 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-wider text-white">
                      <Brain className="h-3 w-3 text-[#DC2626]" />
                      Consciência Corpo &amp; Mente
                    </span>
                    <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-white">
                      Você entende que transformar o físico exige primeiro alinhar a mente?
                    </h1>
                    <p className="text-xs leading-relaxed text-[#A1A1AA]">
                      Na EJ Consultoria, não transformamos só o seu corpo — transformamos a sua visão sobre ele e como ele responde aos estímulos.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {MINDSET_OPTIONS.map((opt) => {
                      const selected = conscienciaCorpoMente === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            triggerHaptic(8);
                            setConscienciaCorpoMente(opt.value);
                          }}
                          className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-all active:scale-[0.985] ${
                            selected
                              ? 'border-[#DC2626] bg-[#991B1B]/22 text-white'
                              : 'border-white/[0.08] bg-[#111115] text-[#FAFAFA]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white">{opt.title}</p>
                            <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                              {opt.desc}
                            </p>
                          </div>
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? 'border-[#DC2626] bg-[#DC2626] text-white'
                                : 'border-white/20'
                            }`}
                          >
                            {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* PERGUNTA 6: COMPROMISSO DE MUDANÇA */}
              {step === 6 && (
                <>
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/45 bg-[#991B1B]/20 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-wider text-white">
                      <Flame className="h-3 w-3 text-[#DC2626]" />
                      Compromisso Real
                    </span>
                    <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-tight text-white">
                      Você está realmente preparado(a) para mudar de hábitos?
                    </h1>
                    <p className="text-xs leading-relaxed text-[#A1A1AA]">
                      Resultados sólidos nascem da decisão diária de construir uma nova versão de si mesmo(a).
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {COMMITMENT_OPTIONS.map((opt) => {
                      const selected = compromissoMudanca === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            triggerHaptic(8);
                            setCompromissoMudanca(opt.value);
                          }}
                          className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-all active:scale-[0.985] ${
                            selected
                              ? 'border-[#DC2626] bg-[#991B1B]/22 text-white'
                              : 'border-white/[0.08] bg-[#111115] text-[#FAFAFA]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white">{opt.title}</p>
                            <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                              {opt.desc}
                            </p>
                          </div>
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? 'border-[#DC2626] bg-[#DC2626] text-white'
                                : 'border-white/20'
                            }`}
                          >
                            {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Rodapé fixo com CTA */}
        <footer className="pb-2 pt-3">
          <button
            type="button"
            disabled={!canContinue || saving}
            onClick={() => void handleNext()}
            className="btn-crimson-accent flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold disabled:opacity-40"
          >
            {step === TOTAL_STEPS ? (
              <>
                <Sparkles className="h-4 w-4" />
                <span>
                  {saving
                    ? 'Salvando diagnóstico...'
                    : isRedo
                      ? 'Salvar Novo Diagnóstico'
                      : 'Concluir Diagnóstico & Entrar'}
                </span>
              </>
            ) : (
              <>
                <span>Próxima Pergunta</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </footer>
      </div>
    </div>
  );
}

