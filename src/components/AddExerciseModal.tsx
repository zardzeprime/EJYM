import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { Dumbbell, Link2, Plus, Upload, X } from 'lucide-react';
import { MUSCLE_GROUPS, getDefaultGifForMuscleGroup } from '../data/exerciseLibrary.ts';
import { triggerHaptic } from '../lib/integrations.ts';
import { SPRING_SHEET } from '../lib/motion.ts';

export interface NewExerciseFormInput {
  nomePt: string;
  grupoMuscular: string;
  musculoPrimario: string;
  musculosSecundarios: string[];
  equipamento: string;
  gifUrl: string;
  explicacaoPratica: string;
  biomecanicaTecnica: string;
  instrucoesExecucao: string[];
  dicasPostura: string[];
  errosComuns: string[];
}

interface AddExerciseModalProps {
  isOpen: boolean;
  existingCategories: string[];
  onClose: () => void;
  onSave: (input: NewExerciseFormInput) => Promise<void>;
}

/**
 * Fluxo rápido do Treinador (+ Novo Exercício na Biblioteca):
 * Suporta categorias ilimitadas, link externo (.gif/.mp4/.webm) ou upload local de arquivo GIF,
 * explicação prática didática e análise biomecânica — disponível imediatamente em todas as fichas.
 */
export function AddExerciseModal({
  isOpen,
  existingCategories,
  onClose,
  onSave,
}: AddExerciseModalProps) {
  const dragControls = useDragControls();
  const [nomePt, setNomePt] = useState('');
  const [grupoMuscular, setGrupoMuscular] = useState<string>('Peito');
  const [customCategory, setCustomCategory] = useState('');
  const [musculoPrimario, setMusculoPrimario] = useState('');
  const [musculosSecundarios, setMusculosSecundarios] = useState('');
  const [equipamento, setEquipamento] = useState('Máquina Articulada');
  const [gifUrl, setGifUrl] = useState('');
  const [uploadName, setUploadName] = useState('');
  const [explicacaoPratica, setExplicacaoPratica] = useState('');
  const [biomecanicaTecnica, setBiomecanicaTecnica] = useState('');
  const [errosComuns, setErrosComuns] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const categories = Array.from(new Set([...MUSCLE_GROUPS, ...existingCategories]));

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 2_500_000) {
      setError('Arquivo muito grande (máx. 2,5 MB). Para vídeos maiores, cole uma URL HTTPS.');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setGifUrl(reader.result);
        setUploadName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const resolvedName = nomePt.trim();
    const resolvedCategory = customCategory.trim() || grupoMuscular.trim() || 'Personalizado';
    if (resolvedName.length < 2) {
      setError('Informe o nome do exercício em português.');
      return;
    }

    setSaving(true);
    triggerHaptic(14);
    try {
      const resolvedGif =
        gifUrl.trim() || getDefaultGifForMuscleGroup(resolvedCategory);
      const secList = musculosSecundarios
        .split(/[,;]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const errList = errosComuns
        .split(/\n|;/)
        .map((s) => s.trim())
        .filter(Boolean);

      await onSave({
        nomePt: resolvedName,
        grupoMuscular: resolvedCategory,
        musculoPrimario: musculoPrimario.trim() || resolvedCategory,
        musculosSecundarios: secList,
        equipamento: equipamento.trim() || 'Livre',
        gifUrl: resolvedGif,
        explicacaoPratica:
          explicacaoPratica.trim() ||
          'Estabilize a postura, controle a fase excêntrica em 2 a 3 segundos e execute o movimento com amplitude segura.',
        biomecanicaTecnica:
          biomecanicaTecnica.trim() ||
          `Recrutamento direcionado para ${musculoPrimario.trim() || resolvedCategory}, priorizando controle articular e tensão mecânica contínua.`,
        instrucoesExecucao: explicacaoPratica.trim()
          ? [explicacaoPratica.trim()]
          : ['Execute com postura estável e cadência controlada.'],
        dicasPostura: [
          'Mantenha respiração controlada e alinhamento articular neutro durante toda a série.',
        ],
        errosComuns: errList,
      });

      setNomePt('');
      setCustomCategory('');
      setMusculoPrimario('');
      setMusculosSecundarios('');
      setGifUrl('');
      setUploadName('');
      setExplicacaoPratica('');
      setBiomecanicaTecnica('');
      setErrosComuns('');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[78] flex items-end justify-center bg-black/82 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.form
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={SPRING_SHEET}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.35 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 500) onClose();
            }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            className="native-scroll max-h-[92dvh] w-full max-w-[480px] space-y-4 overflow-y-auto rounded-t-3xl border border-white/[0.08] bg-[#111115] p-5 sm:rounded-3xl"
            style={{ paddingBottom: 'calc(max(var(--sab), 1.4rem) + 0.5rem)' }}
          >
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="-mt-2 flex cursor-grab touch-none justify-center py-2 active:cursor-grabbing"
              aria-hidden="true"
            >
              <div className="h-1 w-10 rounded-full bg-white/20" />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-medium text-[#DC2626]">
                  Biblioteca Expansível · Treinador
                </span>
                <h2 className="mt-0.5 text-lg font-semibold text-[#FAFAFA]">
                  Novo Exercício na Biblioteca
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar cadastro de exercício"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#18181E] text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A1A1AA]">
                Nome do exercício (PT-BR) *
              </label>
              <input
                type="text"
                required
                value={nomePt}
                onChange={(e) => setNomePt(e.target.value)}
                placeholder="Ex.: Elevação Pélvica Unilateral no Smith"
                className="mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3.5 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/50 focus:border-[#DC2626] focus:outline-none"
              />
            </div>

            {/* Categoria existente ou Nova Categoria Ilimitada */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA]">
                  Categoria / Grupo Muscular
                </label>
                <select
                  value={grupoMuscular}
                  onChange={(e) => setGrupoMuscular(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2.5 text-xs text-white focus:border-[#DC2626] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA]">
                  Ou crie nova categoria livre
                </label>
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Ex.: Mobilidade, Reabilitação, LPO..."
                  className="mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2.5 text-xs text-white placeholder:text-[#A1A1AA]/50 focus:border-[#DC2626] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA]">
                  Músculo Primário
                </label>
                <input
                  type="text"
                  value={musculoPrimario}
                  onChange={(e) => setMusculoPrimario(e.target.value)}
                  placeholder="Ex.: Glúteo Máximo"
                  className="mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2.5 text-xs text-white focus:border-[#DC2626] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA]">
                  Equipamento
                </label>
                <input
                  type="text"
                  value={equipamento}
                  onChange={(e) => setEquipamento(e.target.value)}
                  placeholder="Máquina, Polia, Halteres..."
                  className="mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2.5 text-xs text-white focus:border-[#DC2626] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A1A1AA]">
                Músculos Secundários (separados por vírgula)
              </label>
              <input
                type="text"
                value={musculosSecundarios}
                onChange={(e) => setMusculosSecundarios(e.target.value)}
                placeholder="Ex.: Isquiotibiais, Core, Adutores"
                className="mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2.5 text-xs text-white focus:border-[#DC2626] focus:outline-none"
              />
            </div>

            {/* Mídia: Link GIF/Vídeo OU Upload de arquivo .gif */}
            <div className="space-y-2.5 rounded-2xl border border-white/[0.06] bg-[#09090B]/80 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-medium text-[#FAFAFA]">
                  <Link2 className="h-3.5 w-3.5 text-[#DC2626]" />
                  GIF Animado ou Vídeo (.gif / .mp4 / .webm)
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#DC2626]/45 bg-[#991B1B]/22 px-2.5 py-1.5 text-[11px] font-medium text-white">
                  <Upload className="h-3 w-3" />
                  Enviar .GIF
                  <input
                    type="file"
                    accept="image/gif,image/webp,video/mp4,video/webm"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e.target.files?.[0])}
                  />
                </label>
              </div>

              <input
                type="text"
                value={gifUrl.startsWith('data:') ? '' : gifUrl}
                onChange={(e) => {
                  setGifUrl(e.target.value);
                  setUploadName('');
                }}
                placeholder="Cole a URL HTTPS do GIF ou vídeo (opcional)"
                className="w-full rounded-xl border border-white/[0.06] bg-[#111115] px-3 py-2 text-xs text-white placeholder:text-[#A1A1AA]/50 focus:border-[#DC2626] focus:outline-none"
              />

              {uploadName && (
                <p className="text-[11px] text-emerald-300">
                  Arquivo carregado: {uploadName}
                </p>
              )}

              {gifUrl && (
                <div className="flex h-28 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5">
                  {gifUrl.startsWith('data:video/') || /\.(mp4|webm)(\?|$)/i.test(gifUrl) ? (
                    <video
                      src={gifUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <img
                      src={gifUrl}
                      alt="Prévia do exercício"
                      className="h-full w-full object-contain"
                    />
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A1A1AA]">
                Como Executar na Prática (didático) *
              </label>
              <textarea
                rows={3}
                required
                value={explicacaoPratica}
                onChange={(e) => setExplicacaoPratica(e.target.value)}
                placeholder="Explique posicionamento, controle da descida e sensação muscular em linguagem simples..."
                className="mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] p-3 text-xs text-white placeholder:text-[#A1A1AA]/50 focus:border-[#DC2626] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A1A1AA]">
                Análise Biomecânica &amp; Cinesiologia
              </label>
              <textarea
                rows={3}
                value={biomecanicaTecnica}
                onChange={(e) => setBiomecanicaTecnica(e.target.value)}
                placeholder="Articulações envolvidas, plano de movimento, perfil de resistência e estabilização..."
                className="mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] p-3 text-xs text-white placeholder:text-[#A1A1AA]/50 focus:border-[#DC2626] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A1A1AA]">
                Erros Comuns a Evitar (opcional, 1 por linha)
              </label>
              <textarea
                rows={2}
                value={errosComuns}
                onChange={(e) => setErrosComuns(e.target.value)}
                placeholder="Ex.: Hiperextender a lombar no topo do movimento"
                className="mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] p-3 text-xs text-white placeholder:text-[#A1A1AA]/50 focus:border-[#DC2626] focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-[#DC2626]/45 bg-[#991B1B]/20 px-3 py-2 text-xs text-white">
                {error}
              </p>
            )}

            <motion.button
              type="submit"
              whileTap={{ scale: 0.975 }}
              disabled={saving}
              className="btn-crimson-accent flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-semibold disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Dumbbell className="h-4 w-4 animate-pulse" />
                  Salvando na Biblioteca...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Adicionar Exercício à Biblioteca
                </>
              )}
            </motion.button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
