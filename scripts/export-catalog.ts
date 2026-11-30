import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execSync } from 'node:child_process';
import * as dotenv from 'dotenv';
import PDFDocument from 'pdfkit';
import { EXERCISE_LIBRARY, MUSCLE_GROUPS } from '../src/data/exerciseLibrary.ts';
import { listBibliotecaExercicios } from '../src/db/repository.ts';
import type { ExerciseLibraryItem } from '../src/types/app.ts';

dotenv.config({ path: '.env' });
dotenv.config({ path: '.env.local' });

function resolveWindowsDesktopDir(): string {
  const candidates: string[] = [];
  if (process.platform === 'win32') {
    try {
      const psDesk = execSync(
        'powershell -NoProfile -Command "[Environment]::GetFolderPath(\'Desktop\')"',
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
      ).trim();
      if (psDesk) candidates.push(psDesk);
    } catch {
      // Fallback below
    }
  }
  const home = os.homedir();
  candidates.push(
    path.join(home, 'OneDrive', 'Área de Trabalho'),
    path.join(home, 'OneDrive', 'Desktop'),
    path.join(home, 'Desktop'),
    path.join(home, 'Área de Trabalho')
  );

  for (const dir of candidates) {
    if (dir && fs.existsSync(dir)) return dir;
  }
  return home;
}

function resolveTargetExportDir(): string {
  const desktop = resolveWindowsDesktopDir();
  const preferredSubdirs = ['AIDEN', 'ejym-app', 'edin-app'];
  for (const sub of preferredSubdirs) {
    const full = path.join(desktop, sub);
    if (fs.existsSync(full) && fs.statSync(full).isDirectory()) {
      return full;
    }
  }
  return desktop;
}

async function loadAllExercises(): Promise<{
  items: ExerciseLibraryItem[];
  source: string;
}> {
  const merged = new Map<string, ExerciseLibraryItem>();
  for (const seed of EXERCISE_LIBRARY) {
    merged.set(seed.id, seed);
  }

  let source = 'seed-local (135 exercícios validados)';
  try {
    const dbRows = await listBibliotecaExercicios();
    if (dbRows.length > 0) {
      for (const row of dbRows) {
        merged.set(row.id, {
          id: row.id,
          nomePt: row.nomePt,
          grupoMuscular: row.grupoMuscular,
          musculoPrimario: row.musculoPrimario,
          musculosSecundarios: row.musculosSecundarios,
          equipamento: row.equipamento,
          gifUrl: row.gifUrl,
          explicacaoPratica: row.explicacaoPratica,
          biomecanicaTecnica: row.biomecanicaTecnica,
          instrucoesExecucao: row.instrucoesExecucao,
          dicasPostura: row.dicasPostura,
          errosComuns: row.errosComuns,
        });
      }
      source = `Supabase biblioteca_exercicios (${dbRows.length} registros) + seed sincronizado`;
    }
  } catch {
    // Fallback offline-first para EXERCISE_LIBRARY
  }

  return { items: Array.from(merged.values()), source };
}

function groupExercises(
  items: ExerciseLibraryItem[]
): Array<{ group: string; exercises: ExerciseLibraryItem[] }> {
  const map = new Map<string, ExerciseLibraryItem[]>();
  for (const ex of items) {
    const g = (ex.grupoMuscular || 'Outros').trim();
    const list = map.get(g) ?? [];
    list.push(ex);
    map.set(g, list);
  }

  const orderedGroupNames = [
    ...MUSCLE_GROUPS.filter((g) => map.has(g)),
    ...Array.from(map.keys())
      .filter((g) => !(MUSCLE_GROUPS as readonly string[]).includes(g))
      .sort((a, b) => a.localeCompare(b, 'pt-BR')),
  ];

  return orderedGroupNames.map((group) => ({
    group,
    exercises: (map.get(group) ?? []).sort((a, b) =>
      a.nomePt.localeCompare(b.nomePt, 'pt-BR')
    ),
  }));
}

function generateTxtCatalog(
  grouped: Array<{ group: string; exercises: ExerciseLibraryItem[] }>,
  total: number,
  generatedAtBr: string
): string {
  const line = '='.repeat(82);
  const subline = '-'.repeat(82);
  const out: string[] = [];

  out.push(line);
  out.push('EJYM — by EJ CONSULTORIA (Esdras Oliveira)');
  out.push('CATALOGO OFICIAL DE EXERCICIOS — EXECUCAO PRATICA & BIOMECANICA');
  out.push(line);
  out.push(`Gerado em: ${generatedAtBr}`);
  out.push(`Total de exercicios: ${total} | Grupos musculares: ${grouped.length}`);
  out.push('');
  out.push('INDICE POR GRUPO MUSCULAR');
  out.push(subline);
  grouped.forEach((g, idx) => {
    out.push(
      `${String(idx + 1).padStart(2, '0')}. ${g.group.padEnd(24, ' ')} (${g.exercises.length} exercicios)`
    );
  });
  out.push('');

  let globalIndex = 1;
  for (const section of grouped) {
    out.push(line);
    out.push(
      `GRUPO MUSCULAR: ${section.group.toUpperCase()} (${section.exercises.length} EXERCICIOS)`
    );
    out.push(line);
    out.push('');

    for (const ex of section.exercises) {
      out.push(`${String(globalIndex).padStart(3, '0')}. ${ex.nomePt}`);
      out.push(`     Musculo Principal : ${ex.musculoPrimario}`);
      if (ex.musculosSecundarios.length > 0) {
        out.push(`     Sinergistas       : ${ex.musculosSecundarios.join(', ')}`);
      }
      out.push(`     Equipamento       : ${ex.equipamento}`);
      out.push(`     Execucao Pratica  : ${ex.explicacaoPratica}`);
      out.push(`     Biomecanica       : ${ex.biomecanicaTecnica}`);
      out.push('');
      globalIndex += 1;
    }
  }

  out.push(line);
  out.push('EJYM (by EJ Consultoria) — Periodizacao Cientifica & Biomecanica Aplicada');
  out.push(line);
  return out.join('\r\n');
}

function generatePdfCatalog(
  outputPath: string,
  grouped: Array<{ group: string; exercises: ExerciseLibraryItem[] }>,
  total: number,
  generatedAtBr: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 48, bottom: 48, left: 46, right: 46 },
      bufferPages: true,
      info: {
        Title: 'Catálogo Oficial de Exercícios — EJYM (by EJ Consultoria)',
        Author: 'EJ Consultoria · Esdras Oliveira',
        Subject: `Biblioteca completa com ${total} exercícios, execução prática e biomecânica`,
      },
    });

    const stream = fs.createWriteStream(outputPath);
    stream.on('finish', resolve);
    stream.on('error', reject);
    doc.on('error', reject);
    doc.pipe(stream);

    const pageWidth = doc.page.width;
    const contentWidth = pageWidth - doc.page.margins.left - doc.page.margins.right;
    const OBSIDIAN = '#09090B';
    const GRAPHITE = '#18181E';
    const CRIMSON = '#DC2626';
    const CRIMSON_DEEP = '#991B1B';
    const INK = '#18181B';
    const MUTED = '#52525B';
    const BORDER = '#E4E4E7';
    const CARD_BG = '#FAFAFA';

    // ==================== CAPA / BANNER SUPERIOR ====================
    doc.save();
    doc.rect(0, 0, pageWidth, 168).fill(OBSIDIAN);
    doc.rect(0, 165, pageWidth, 3).fill(CRIMSON);

    doc
      .fillColor(CRIMSON)
      .font('Helvetica-Bold')
      .fontSize(10)
      .text('EJ CONSULTORIA · ESDRAS OLIVEIRA', 46, 36, {
        characterSpacing: 1.8,
      });

    doc
      .fillColor('#FAFAFA')
      .font('Helvetica-Bold')
      .fontSize(26)
      .text('EJYM — Catálogo de Exercícios', 46, 56);

    doc
      .fillColor('#A1A1AA')
      .font('Helvetica')
      .fontSize(11)
      .text(
        'Biblioteca completa de prescrição esportiva, execução prática didática e análise biomecânica.',
        46,
        92,
        { width: contentWidth }
      );

    doc
      .fillColor('#FAFAFA')
      .font('Helvetica-Bold')
      .fontSize(10)
      .text(
        `${total} EXERCÍCIOS   ·   ${grouped.length} GRUPOS MUSCULARES   ·   ATUALIZADO EM ${generatedAtBr.toUpperCase()}`,
        46,
        132
      );
    doc.restore();

    // ==================== ÍNDICE POR GRUPO MUSCULAR ====================
    doc.y = 192;
    doc
      .fillColor(CRIMSON_DEEP)
      .font('Helvetica-Bold')
      .fontSize(11)
      .text('ÍNDICE POR GRUPO MUSCULAR', 46, doc.y, { characterSpacing: 1.2 });

    doc.moveDown(0.5);

    const colGap = 14;
    const colWidth = (contentWidth - colGap) / 2;
    const startIndexY = doc.y;
    const half = Math.ceil(grouped.length / 2);

    grouped.forEach((section, idx) => {
      const col = idx < half ? 0 : 1;
      const row = idx < half ? idx : idx - half;
      const x = 46 + col * (colWidth + colGap);
      const y = startIndexY + row * 28;

      doc.save();
      doc
        .roundedRect(x, y, colWidth, 23, 5)
        .fillAndStroke(CARD_BG, BORDER);
      doc
        .fillColor(CRIMSON)
        .font('Helvetica-Bold')
        .fontSize(9)
        .text(String(idx + 1).padStart(2, '0'), x + 9, y + 7);
      doc
        .fillColor(INK)
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .text(section.group, x + 28, y + 7, { width: colWidth - 95 });
      doc
        .fillColor(MUTED)
        .font('Helvetica')
        .fontSize(9)
        .text(`${section.exercises.length} exerc.`, x + colWidth - 62, y + 7, {
          width: 54,
          align: 'right',
        });
      doc.restore();
    });

    doc.y = startIndexY + half * 28 + 18;

    // Nota de uso profissional
    doc.save();
    doc
      .roundedRect(46, doc.y, contentWidth, 54, 6)
      .fillAndStroke('#F4F4F5', BORDER);
    doc.rect(46, doc.y, 4, 54).fill(CRIMSON);
    doc
      .fillColor(INK)
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text('Uso Profissional · EJ Consultoria', 60, doc.y + 10);
    doc
      .fillColor(MUTED)
      .font('Helvetica')
      .fontSize(8.8)
      .text(
        'Todos os exercícios listados abaixo possuem demonstração em GIF animado real no aplicativo EJYM, acompanhados de guia prático passo a passo e análise cinesiológica.',
        60,
        doc.y + 24,
        { width: contentWidth - 26 }
      );
    doc.restore();

    // ==================== SEÇÕES POR GRUPO MUSCULAR ====================
    let globalCounter = 1;

    for (const section of grouped) {
      doc.addPage();

      // Cabeçalho de seção escuro com filete carmesim
      doc.save();
      doc.roundedRect(46, 48, contentWidth, 34, 6).fill(GRAPHITE);
      doc.rect(46, 48, 5, 34).fill(CRIMSON);
      doc
        .fillColor('#FAFAFA')
        .font('Helvetica-Bold')
        .fontSize(13)
        .text(section.group.toUpperCase(), 62, 58);
      doc
        .fillColor('#A1A1AA')
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .text(
          `${section.exercises.length} exercícios`,
          46,
          60,
          { width: contentWidth - 14, align: 'right' }
        );
      doc.restore();

      doc.y = 94;

      for (const ex of section.exercises) {
        const praticaText = ex.explicacaoPratica || 'Execução controlada e amplitude segura.';
        const metaText = `Alvo: ${ex.musculoPrimario}   ·   Equipamento: ${ex.equipamento}`;

        doc.font('Helvetica').fontSize(8.5);
        const praticaHeight = doc.heightOfString(praticaText, {
          width: contentWidth - 24,
          lineGap: 1.5,
        });
        const cardHeight = 36 + praticaHeight + 10;

        if (doc.y + cardHeight > doc.page.height - 58) {
          doc.addPage();
          doc.y = 48;
        }

        const cardY = doc.y;
        doc.save();
        doc
          .roundedRect(46, cardY, contentWidth, cardHeight, 6)
          .fillAndStroke(CARD_BG, BORDER);

        // Número + Nome
        doc
          .fillColor(CRIMSON)
          .font('Helvetica-Bold')
          .fontSize(9)
          .text(`#${String(globalCounter).padStart(3, '0')}`, 56, cardY + 9);

        doc
          .fillColor(INK)
          .font('Helvetica-Bold')
          .fontSize(10)
          .text(ex.nomePt, 88, cardY + 8, { width: contentWidth - 102 });

        // Músculo principal e equipamento
        doc
          .fillColor(CRIMSON_DEEP)
          .font('Helvetica-Bold')
          .fontSize(8)
          .text(metaText, 56, cardY + 23, { width: contentWidth - 24 });

        // Resumo prático de execução
        doc
          .fillColor(MUTED)
          .font('Helvetica')
          .fontSize(8.5)
          .text(praticaText, 56, cardY + 36, {
            width: contentWidth - 24,
            lineGap: 1.5,
          });
        doc.restore();

        doc.y = cardY + cardHeight + 7;
        globalCounter += 1;
      }
    }

    // ==================== RODAPÉ COM NUMERAÇÃO DE PÁGINAS ====================
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      const footerY = doc.page.height - 30;
      doc
        .fillColor('#71717A')
        .font('Helvetica')
        .fontSize(8)
        .text('EJYM · by EJ Consultoria (Esdras Oliveira)', 46, footerY, {
          lineBreak: false,
        });
      doc
        .fillColor('#71717A')
        .font('Helvetica-Bold')
        .fontSize(8)
        .text(
          `Página ${i + 1} de ${range.count}`,
          46,
          footerY,
          { width: contentWidth, align: 'right', lineBreak: false }
        );
    }

    doc.end();
  });
}

async function main() {
  const targetDir = resolveTargetExportDir();
  const { items, source } = await loadAllExercises();
  const grouped = groupExercises(items);

  const generatedAtBr = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const txtPath = path.join(targetDir, 'Catalogo_Exercicios_EJYM.txt');
  const pdfPath = path.join(targetDir, 'Catalogo_Exercicios_EJYM.pdf');

  const txtContent = generateTxtCatalog(grouped, items.length, generatedAtBr);
  fs.writeFileSync(txtPath, txtContent, 'utf8');
  await generatePdfCatalog(pdfPath, grouped, items.length, generatedAtBr);

  const txtSize = fs.statSync(txtPath).size;
  const pdfSize = fs.statSync(pdfPath).size;

  console.log(`[EJYM Catalog Export] Origem: ${source}`);
  console.log(`[EJYM Catalog Export] Total: ${items.length} exercícios em ${grouped.length} grupos`);
  console.log(`[EJYM Catalog Export] TXT salvo em: ${txtPath} (${txtSize} bytes)`);
  console.log(`[EJYM Catalog Export] PDF salvo em: ${pdfPath} (${pdfSize} bytes)`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[EJYM Catalog Export] Falha:', err);
    process.exit(1);
  });
