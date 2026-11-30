import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  Camera,
  ImagePlus,
  Loader2,
  Scale,
  Trash2,
  X,
} from 'lucide-react';
import { SpotlightCard } from './SpotlightCard.tsx';
import { getTodayIso } from '../data/defaultData.ts';
import { triggerHaptic } from '../lib/integrations.ts';
import { SPRING_PILL, SPRING_SHEET } from '../lib/motion.ts';
import { uploadEvolutionPhotoToStorage } from '../lib/supabaseClient.ts';
import type {
  EvolutionPhotoAngle,
  EvolutionPhotoEntry,
  UserProfile,
} from '../types/app.ts';

interface EvolutionPhotoGalleryProps {
  profile: UserProfile;
  photos: EvolutionPhotoEntry[];
  onAddPhoto: (
    entry: Omit<EvolutionPhotoEntry, 'id' | 'createdAt' | 'synced'>
  ) => Promise<void>;
  onDeletePhoto: (id: string) => void;
}

const ANGLES: EvolutionPhotoAngle[] = ['Frente', 'Costas', 'Perfil'];

function formatDateBr(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function diffDaysBetween(isoA: string, isoB: string): number {
  const a = new Date(`${isoA}T12:00:00`).getTime();
  const b = new Date(`${isoB}T12:00:00`).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / 86400_000);
}

/**
 * Evolução Visual por Fotos (Antes & Depois) — EJYM V6:
 * Upload para Supabase Storage (`evolucao-fotos`), registro em `fotos_evolucao`
 * e comparador interativo lado a lado com delta automático de dias e peso corporal.
 */
export function EvolutionPhotoGallery({
  profile,
  photos,
  onAddPhoto,
  onDeletePhoto,
}: EvolutionPhotoGalleryProps) {
  const [angleFilter, setAngleFilter] = useState<'Todos' | EvolutionPhotoAngle>('Todos');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<EvolutionPhotoEntry | null>(null);

  // Formulário de nova foto
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [angle, setAngle] = useState<EvolutionPhotoAngle>('Frente');
  const [dateIso, setDateIso] = useState<string>(getTodayIso());
  const [weightInput, setWeightInput] = useState<string>(
    profile.currentWeightKg.toFixed(1)
  );
  const [obsInput, setObsInput] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const sheetDragControls = useDragControls();

  useEffect(() => {
    setWeightInput(profile.currentWeightKg.toFixed(1));
  }, [profile.currentWeightKg]);

  useEffect(() => {
    if (!uploadOpen && !lightboxPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUploadOpen(false);
        setLightboxPhoto(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [uploadOpen, lightboxPhoto]);

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const sortedPhotos = useMemo(() => {
    const filtered =
      angleFilter === 'Todos'
        ? photos
        : photos.filter((p) => p.angulo === angleFilter);
    return [...filtered].sort((a, b) => {
      const cmp = b.dataRegistro.localeCompare(a.dataRegistro);
      return cmp !== 0 ? cmp : b.createdAt.localeCompare(a.createdAt);
    });
  }, [photos, angleFilter]);

  // Seletores Esquerda (Antes) e Direita (Depois) com swap inteligente
  const [leftId, setLeftId] = useState<string>('');
  const [rightId, setRightId] = useState<string>('');

  const rightPhoto = useMemo(
    () => sortedPhotos.find((p) => p.id === rightId) ?? sortedPhotos[0] ?? null,
    [sortedPhotos, rightId]
  );

  const leftPhoto = useMemo(() => {
    const found = sortedPhotos.find((p) => p.id === leftId && p.id !== rightPhoto?.id);
    if (found) return found;
    if (sortedPhotos.length >= 2) {
      return (
        sortedPhotos.find(
          (p, idx) => idx === sortedPhotos.length - 1 && p.id !== rightPhoto?.id
        ) ??
        sortedPhotos.find((p) => p.id !== rightPhoto?.id) ??
        sortedPhotos[0]
      );
    }
    return sortedPhotos[0] ?? null;
  }, [sortedPhotos, leftId, rightPhoto?.id]);

  const handleSelectLeft = (nextId: string) => {
    if (rightPhoto && nextId === rightPhoto.id && leftPhoto) {
      setRightId(leftPhoto.id);
    }
    setLeftId(nextId);
  };

  const handleSelectRight = (nextId: string) => {
    if (leftPhoto && nextId === leftPhoto.id && rightPhoto) {
      setLeftId(rightPhoto.id);
    }
    setRightId(nextId);
  };

  const comparisonDelta = useMemo(() => {
    if (!leftPhoto || !rightPhoto || leftPhoto.id === rightPhoto.id) return null;
    const days = diffDaysBetween(leftPhoto.dataRegistro, rightPhoto.dataRegistro);
    const weightDiff = Number((rightPhoto.pesoKg - leftPhoto.pesoKg).toFixed(1));
    return {
      days,
      weightDiff,
      weightText: `${weightDiff > 0 ? '+' : ''}${weightDiff.toFixed(1).replace('.', ',')} kg`,
      daysText: `${days >= 0 ? '+' : ''}${days} ${Math.abs(days) === 1 ? 'dia' : 'dias'}`,
    };
  }, [leftPhoto, rightPhoto]);

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Selecione uma imagem válida (JPG, PNG ou WebP).');
      return;
    }
    setUploadError(null);
    if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    if (!selectedFile) {
      setUploadError('Escolha uma foto antes de salvar.');
      return;
    }
    const parsedWeight = parseFloat(weightInput.replace(',', '.'));
    if (!Number.isFinite(parsedWeight) || parsedWeight < 25 || parsedWeight > 280) {
      setUploadError('Informe um peso corporal válido (kg).');
      return;
    }

    setUploading(true);
    triggerHaptic(14);
    try {
      const { url } = await uploadEvolutionPhotoToStorage(
        selectedFile,
        profile.id,
        angle
      );
      await onAddPhoto({
        alunoId: profile.id,
        fotoUrl: url,
        angulo: angle,
        pesoKg: Number(parsedWeight.toFixed(1)),
        observacao: obsInput.trim() || undefined,
        dataRegistro: dateIso || getTodayIso(),
      });
      setSelectedFile(null);
      if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
      setObsInput('');
      setRightId('');
      setUploadOpen(false);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Não foi possível salvar a foto.'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho + Botão Nova Foto */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#FAFAFA]">
            Evolução Visual (Fotos)
          </h2>
          <p className="mt-0.5 text-xs text-[#A1A1AA]">
            Compare seu físico lado a lado por data, ângulo e peso corporal
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            triggerHaptic(10);
            setDateIso(getTodayIso());
            setWeightInput(profile.currentWeightKg.toFixed(1));
            setUploadError(null);
            setUploadOpen(true);
          }}
          className="btn-crimson-accent inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          <Camera className="h-3.5 w-3.5" />
          Nova Foto
        </motion.button>
      </div>

      {/* Filtro de Ângulo */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {(['Todos', ...ANGLES] as const).map((ang) => {
          const active = angleFilter === ang;
          return (
            <button
              key={ang}
              type="button"
              onClick={() => {
                triggerHaptic(6);
                setAngleFilter(ang);
                setLeftId('');
                setRightId('');
              }}
              className="relative shrink-0 rounded-xl px-3.5 py-2 text-xs font-medium"
            >
              {active ? (
                <motion.span
                  layoutId="photo-angle-filter"
                  transition={SPRING_PILL}
                  className="absolute inset-0 rounded-xl border border-[#DC2626]/50 bg-[#991B1B]/22"
                />
              ) : (
                <span className="absolute inset-0 rounded-xl border border-white/[0.06] bg-[#111115]/85" />
              )}
              <span
                className={`relative z-10 ${
                  active ? 'font-semibold text-white' : 'text-[#A1A1AA]'
                }`}
              >
                {ang}
              </span>
            </button>
          );
        })}
      </div>

      {/* Comparador Lado a Lado (Antes vs. Depois) */}
      {sortedPhotos.length >= 2 && leftPhoto && rightPhoto ? (
        <SpotlightCard accent="crimson" className="space-y-4 p-5">
          {/* Seletores Esquerda vs. Direita */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-[#A1A1AA]">
                Antes (Esquerda)
              </label>
              <select
                value={leftPhoto.id}
                onChange={(e) => handleSelectLeft(e.target.value)}
                className="font-numeric mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B]/90 px-2.5 py-2 text-xs text-white"
              >
                {sortedPhotos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {formatDateBr(p.dataRegistro)} · {p.angulo} ({p.pesoKg.toFixed(1)}kg)
                  </option>
                ))}
              </select>
            </div>

            <ArrowRight className="mb-2.5 h-4 w-4 text-[#DC2626]" />

            <div>
              <label className="block text-[11px] font-medium text-[#FAFAFA]">
                Depois (Direita)
              </label>
              <select
                value={rightPhoto.id}
                onChange={(e) => handleSelectRight(e.target.value)}
                className="font-numeric mt-1.5 w-full rounded-xl border border-[#DC2626]/45 bg-[#09090B]/90 px-2.5 py-2 text-xs font-semibold text-white"
              >
                {sortedPhotos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {formatDateBr(p.dataRegistro)} · {p.angulo} ({p.pesoKg.toFixed(1)}kg)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Delta automático: Dias e Peso */}
          {comparisonDelta && (
            <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-[#09090B]/80 p-3.5 text-center">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA]">
                  <CalendarDays className="h-3.5 w-3.5 text-[#DC2626]" />
                  Intervalo
                </span>
                <p className="font-numeric mt-1 text-base font-semibold text-[#FAFAFA]">
                  {comparisonDelta.daysText}
                </p>
              </div>
              <div className="border-l border-white/[0.06]">
                <span className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA]">
                  <Scale className="h-3.5 w-3.5 text-[#DC2626]" />
                  Diferença de Peso
                </span>
                <p className="font-numeric mt-1 text-base font-semibold text-[#FAFAFA]">
                  {comparisonDelta.weightText}
                </p>
              </div>
            </div>
          )}

          {/* Fotos lado a lado */}
          <div className="grid grid-cols-2 gap-3 md:gap-5">
            {[
              { tag: 'Antes', photo: leftPhoto },
              { tag: 'Depois', photo: rightPhoto },
            ].map(({ tag, photo }) => (
              <div
                key={`${tag}-${photo.id}`}
                onClick={() => setLightboxPhoto(photo)}
                className="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/[0.08] bg-[#09090B]"
              >
                <div className="aspect-[3/4] w-full overflow-hidden">
                  <img
                    src={photo.fotoUrl}
                    alt={`${tag} — ${photo.angulo} (${formatDateBr(photo.dataRegistro)})`}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <span className="absolute top-2.5 left-2.5 rounded-lg border border-white/15 bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                  {tag} · {photo.angulo}
                </span>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/65 to-transparent p-3 pt-8">
                  <p className="font-numeric text-xs font-semibold text-white">
                    {formatDateBr(photo.dataRegistro)} ·{' '}
                    {photo.pesoKg.toFixed(1).replace('.', ',')} kg
                  </p>
                  {photo.observacao && (
                    <p className="mt-0.5 truncate text-[11px] text-[#A1A1AA]">
                      {photo.observacao}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </SpotlightCard>
      ) : (
        <SpotlightCard className="space-y-3 p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DC2626]/35 bg-[#991B1B]/18">
            <ImagePlus className="h-6 w-6 text-[#DC2626]" />
          </div>
          <h3 className="text-sm font-semibold text-[#FAFAFA]">
            {sortedPhotos.length === 0
              ? 'Comece seu comparativo Antes & Depois'
              : 'Adicione mais 1 foto para ativar o comparador lado a lado'}
          </h3>
          <p className="prose-reading mx-auto max-w-sm text-xs text-[#A1A1AA]">
            Registre fotos de Frente, Costas ou Perfil com data e peso corporal para
            acompanhar sua transformação visual ao longo do protocolo.
          </p>
        </SpotlightCard>
      )}

      {/* Galeria Completa de Registros */}
      {sortedPhotos.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-medium text-[#A1A1AA]">
            Registros salvos ({sortedPhotos.length})
          </p>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {sortedPhotos.map((photo) => (
              <div
                key={photo.id}
                className="glass-surface group overflow-hidden rounded-2xl border border-white/[0.06]"
              >
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="relative block aspect-[3/4] w-full overflow-hidden bg-[#09090B]"
                >
                  <img
                    src={photo.fotoUrl}
                    alt={`Evolução ${photo.angulo} ${formatDateBr(photo.dataRegistro)}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-2 left-2 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                    {photo.angulo}
                  </span>
                </button>

                <div className="space-y-2 p-3">
                  <div className="flex items-center justify-between gap-1">
                    <div className="min-w-0">
                      <p className="font-numeric text-xs font-semibold text-[#FAFAFA]">
                        {formatDateBr(photo.dataRegistro)}
                      </p>
                      <p className="font-numeric text-[11px] text-[#DC2626]">
                        {photo.pesoKg.toFixed(1).replace('.', ',')} kg
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(8);
                        onDeletePhoto(photo.id);
                      }}
                      aria-label="Excluir foto de evolução"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.06] bg-[#09090B] text-[#A1A1AA] hover:border-[#DC2626]/50 hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {photo.observacao && (
                    <p className="truncate text-[11px] text-[#A1A1AA]">
                      {photo.observacao}
                    </p>
                  )}

                  {sortedPhotos.length >= 2 && (
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSelectLeft(photo.id)}
                        className={`rounded-lg border py-1 text-[10px] font-medium transition-colors ${
                          leftPhoto?.id === photo.id
                            ? 'border-[#DC2626]/60 bg-[#991B1B]/25 text-white'
                            : 'border-white/[0.06] bg-[#09090B] text-[#A1A1AA]'
                        }`}
                      >
                        Antes
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectRight(photo.id)}
                        className={`rounded-lg border py-1 text-[10px] font-medium transition-colors ${
                          rightPhoto?.id === photo.id
                            ? 'border-[#DC2626]/60 bg-[#991B1B]/25 text-white'
                            : 'border-white/[0.06] bg-[#09090B] text-[#A1A1AA]'
                        }`}
                      >
                        Depois
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal / Bottom Sheet: Nova Foto de Evolução */}
      <AnimatePresence>
        {uploadOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[78] flex items-end justify-center bg-black/82 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={() => setUploadOpen(false)}
          >
            <motion.form
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={SPRING_SHEET}
              drag="y"
              dragListener={false}
              dragControls={sheetDragControls}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.35 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 110 || info.velocity.y > 500) setUploadOpen(false);
              }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleUploadSubmit}
              className="native-scroll max-h-[92dvh] w-full max-w-[480px] space-y-4 overflow-y-auto rounded-t-3xl border border-white/[0.08] bg-[#111115] p-5 sm:rounded-3xl"
              style={{ paddingBottom: 'calc(max(var(--sab), 1.4rem) + 0.5rem)' }}
            >
              <div
                onPointerDown={(e) => sheetDragControls.start(e)}
                className="-mt-2 flex cursor-grab touch-none justify-center py-2 active:cursor-grabbing"
                aria-hidden="true"
              >
                <div className="h-1 w-10 rounded-full bg-white/20" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-medium text-[#DC2626]">
                    Supabase Storage · evolucao-fotos
                  </span>
                  <h3 className="mt-0.5 text-lg font-semibold text-[#FAFAFA]">
                    Registrar Foto de Evolução
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.06] bg-[#18181E] text-[#A1A1AA]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Upload de Foto (Celular ou Computador) */}
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2.5 overflow-hidden rounded-2xl border border-dashed border-white/15 bg-[#09090B]/85 p-5 text-center transition-colors hover:border-[#DC2626]/60">
                {previewUrl ? (
                  <>
                    <img
                      src={previewUrl}
                      alt="Prévia da foto"
                      className="max-h-56 w-auto rounded-xl object-contain"
                    />
                    <span className="text-[11px] font-medium text-[#DC2626]">
                      Toque novamente para trocar a imagem
                    </span>
                  </>
                ) : (
                  <>
                    <Camera className="h-7 w-7 text-[#DC2626]" />
                    <span className="text-xs font-semibold text-[#FAFAFA]">
                      Escolher da galeria ou tirar foto
                    </span>
                    <span className="text-[11px] text-[#A1A1AA]">
                      JPG, PNG ou WebP · compressão automática para envio rápido
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileSelected(e.target.files?.[0])}
                />
              </label>

              {/* Seletor de Ângulo */}
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA]">
                  Ângulo da Foto
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {ANGLES.map((ang) => (
                    <button
                      key={ang}
                      type="button"
                      onClick={() => setAngle(ang)}
                      className={`rounded-xl border py-2.5 text-xs font-semibold transition-colors ${
                        angle === ang
                          ? 'border-[#DC2626]/65 bg-[#991B1B]/25 text-white'
                          : 'border-white/[0.06] bg-[#09090B] text-[#A1A1AA]'
                      }`}
                    >
                      {ang}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA]">
                    Data do Registro
                  </label>
                  <input
                    type="date"
                    required
                    value={dateIso}
                    onChange={(e) => setDateIso(e.target.value)}
                    className="font-numeric mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA]">
                    Peso na Data (kg)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    required
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    className="font-numeric mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A1A1AA]">
                  Observação (opcional)
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={obsInput}
                  onChange={(e) => setObsInput(e.target.value)}
                  placeholder='Ex.: "Início do protocolo", "30 dias", "Em jejum"'
                  className="mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3.5 py-2.5 text-xs text-white placeholder:text-[#A1A1AA]/50 focus:border-[#DC2626] focus:outline-none"
                />
              </div>

              {uploadError && (
                <p className="rounded-xl border border-[#DC2626]/45 bg-[#991B1B]/20 px-3 py-2 text-xs text-white">
                  {uploadError}
                </p>
              )}

              <motion.button
                type="submit"
                whileTap={{ scale: 0.975 }}
                disabled={uploading}
                className="btn-crimson-accent flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-semibold disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Enviando foto...
                  </>
                ) : (
                  <>
                    <Camera className="h-4 w-4" />
                    Salvar na Galeria de Evolução
                  </>
                )}
              </motion.button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox de Foto em Tela Cheia */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
            onClick={() => setLightboxPhoto(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-[#111115]"
            >
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-black/70 text-white backdrop-blur-md"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={lightboxPhoto.fotoUrl}
                alt={lightboxPhoto.angulo}
                className="max-h-[75dvh] w-full bg-black object-contain"
              />
              <div className="flex items-center justify-between gap-2 p-4 text-xs">
                <div>
                  <p className="font-numeric font-semibold text-white">
                    {formatDateBr(lightboxPhoto.dataRegistro)} · {lightboxPhoto.angulo}
                  </p>
                  {lightboxPhoto.observacao && (
                    <p className="mt-0.5 text-[#A1A1AA]">{lightboxPhoto.observacao}</p>
                  )}
                </div>
                <span className="font-numeric rounded-xl border border-[#DC2626]/45 bg-[#991B1B]/25 px-3 py-1.5 font-semibold text-white">
                  {lightboxPhoto.pesoKg.toFixed(1).replace('.', ',')} kg
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
