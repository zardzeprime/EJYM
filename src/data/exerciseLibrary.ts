import type { ExerciseLibraryItem, MuscleGroup } from '../types/app.ts';

const CDN = 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@main/';

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Peito',
  'Costas',
  'Ombros',
  'Bíceps',
  'Tríceps',
  'Quadríceps',
  'Posteriores',
  'Glúteos',
  'Panturrilhas',
  'Abdômen',
];

/**
 * Biblioteca Anatômica Oficial EGYM (by EJ Consultoria)
 * 40+ exercícios essenciais com GIFs anatômicos verificados (modelo branco + musculatura ativa em vermelho)
 * servidos via jsDelivr CDN, com guia completo de execução, postura e erros comuns em português.
 */
export const EXERCISE_LIBRARY: ExerciseLibraryItem[] = [
  // ===================== PEITO =====================
  {
    id: 'supino-inclinado-halteres',
    nomePt: 'Supino Inclinado com Halteres',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Superior (Clavicular)',
    musculosSecundarios: ['Deltoide Anterior', 'Tríceps Braquial'],
    equipamento: 'Halteres e Banco 30°',
    gifUrl: `${CDN}pectorals/dumbbell-incline-bench-press.gif`,
    instrucoesExecucao: [
      'Ajuste o banco em 30° e apoie totalmente as costas, mantendo os pés firmes no chão.',
      'Retraia e deprima as escápulas antes de iniciar, posicionando os halteres alinhados ao peitoral superior.',
      'Desça controlando em 3 segundos com os cotovelos a ~45° do tronco até sentir alongamento confortável do peitoral.',
      'Empurre os halteres para cima em arco suave sem bater um no outro no topo e sem perder a retração escapular.',
    ],
    dicasPostura: [
      'Inspire durante a descida (fase excêntrica) e expire na subida (fase concêntrica).',
      'Mantenha os punhos neutros e empilhados diretamente sobre os cotovelos.',
    ],
    errosComuns: [
      'Abrir os cotovelos a 90° em relação ao tronco, sobrecarregando o ombro anterior.',
      'Inclinar o banco em 45° ou mais, transferindo o estímulo excessivamente para o deltoide.',
    ],
  },
  {
    id: 'supino-reto-barra',
    nomePt: 'Supino Reto com Barra',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Maior (Esternocostal)',
    musculosSecundarios: ['Deltoide Anterior', 'Tríceps Braquial'],
    equipamento: 'Barra Livre e Banco Reto',
    gifUrl: `${CDN}pectorals/barbell-bench-press.gif`,
    instrucoesExecucao: [
      'Deite-se com os olhos alinhados sob a barra, pés firmes no chão e leve arco torácico natural.',
      'Segure a barra um pouco além da largura dos ombros com punhos firmes e escápulas fechadas.',
      'Desça a barra de forma controlada até tocar suavemente a linha média/inferior do peitoral.',
      'Empurre com potência mantendo a trajetória levemente diagonal em direção à linha dos ombros.',
    ],
    dicasPostura: [
      'Glúteos permanecem apoiados no banco durante toda a série.',
      'Faça bracing abdominal antes de destravar a barra.',
    ],
    errosComuns: [
      'Quicar a barra no peito para ganhar impulso.',
      'Tirar o quadril do banco ou perder a estabilidade dos pés.',
    ],
  },
  {
    id: 'supino-maquina-articulado',
    nomePt: 'Supino Reto Articulado (Máquina)',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Maior Medial',
    musculosSecundarios: ['Tríceps Braquial', 'Deltoide Anterior'],
    equipamento: 'Máquina Articulada',
    gifUrl: `${CDN}pectorals/lever-chest-press.gif`,
    instrucoesExecucao: [
      'Regule a altura do assento para que as manoplas fiquem alinhadas à linha média do peitoral.',
      'Pressione as escápulas contra o encosto e estenda os braços sem travar totalmente os cotovelos.',
      'Retorne em 2 a 3 segundos até o alongamento máximo sem deixar as placas baterem.',
    ],
    dicasPostura: [
      'Excelente exercício para levar próximo à falha muscular com máxima estabilidade articular.',
    ],
    errosComuns: [
      'Projetar os ombros para frente ao final da empurrada, tirando tensão do peitoral.',
    ],
  },
  {
    id: 'crucifixo-cabo-polia',
    nomePt: 'Crucifixo no Cabo (Crossover Médio)',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Maior (Fibras Mediais)',
    musculosSecundarios: ['Deltoide Anterior', 'Bíceps (Estabilizador)'],
    equipamento: 'Polia Dupla / Crossover',
    gifUrl: `${CDN}pectorals/cable-middle-fly.gif`,
    instrucoesExecucao: [
      'Posicione as polias na altura do peito, dê um passo à frente em base estável e incline levemente o tronco.',
      'Com leve semiflexão fixa nos cotovelos, faça a adução horizontal trazendo as mãos à frente do esterno.',
      'Segure 1 segundo no pico de contração e abra os braços de forma controlada até a linha do tronco.',
    ],
    dicasPostura: [
      'Pense em aproximar os cotovelos um do outro, e não apenas juntar as mãos.',
    ],
    errosComuns: [
      'Flexionar e estender demais os cotovelos transformando o crucifixo em um supino.',
    ],
  },
  {
    id: 'crucifixo-reto-halteres',
    nomePt: 'Crucifixo Reto com Halteres',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Maior',
    musculosSecundarios: ['Deltoide Anterior'],
    equipamento: 'Halteres e Banco Reto',
    gifUrl: `${CDN}pectorals/dumbbell-fly.gif`,
    instrucoesExecucao: [
      'Deite no banco com os halteres acima do peito, palmas voltadas uma para a outra.',
      'Abra os braços em arco amplo mantendo leve flexão nos cotovelos até sentir o alongamento das fibras peitorais.',
      'Retorne fechando o arco até os halteres voltarem sobre a linha dos ombros.',
    ],
    dicasPostura: [
      'Priorize controle na zona de alongamento sem ultrapassar sua mobilidade de ombro.',
    ],
    errosComuns: [
      'Usar carga excessiva e dobrar demais os braços perdendo o braço de alavanca.',
    ],
  },
  {
    id: 'paralelas-peitoral',
    nomePt: 'Mergulho nas Paralelas (Foco Peitoral)',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Inferior',
    musculosSecundarios: ['Tríceps Braquial', 'Deltoide Anterior'],
    equipamento: 'Barras Paralelas',
    gifUrl: `${CDN}pectorals/chest-dip-on-dip-pull-up-cage.gif`,
    instrucoesExecucao: [
      'Segure firme nas barras, incline o tronco levemente à frente (~20°) e mantenha o core ativado.',
      'Desça controladamente até os ombros ficarem ligeiramente abaixo dos cotovelos.',
      'Empurre de volta até quase estender totalmente os braços mantendo a inclinação.',
    ],
    dicasPostura: [
      'Mantenha os ombros deprimidos longe das orelhas no topo do movimento.',
    ],
    errosComuns: [
      'Descer rápido demais com o ombro rodando internamente.',
    ],
  },

  // ===================== COSTAS =====================
  {
    id: 'puxada-alta-frontal',
    nomePt: 'Puxada Alta Frontal na Polia',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso (Grande Dorsal)',
    musculosSecundarios: ['Redondo Maior', 'Romboides', 'Bíceps'],
    equipamento: 'Polia Alta / Puxador',
    gifUrl: `${CDN}lats/cable-pulldown.gif`,
    instrucoesExecucao: [
      'Trave as coxas sob o apoio e segure a barra um pouco além da largura dos ombros.',
      'Inicie deprimindo as escápulas e puxe os cotovelos para baixo em direção às costelas.',
      'Leve a barra até a altura da clavícula com peito aberto, segure 1s e suba alongando totalmente os dorsais.',
    ],
    dicasPostura: [
      'Mantenha apenas uma leve inclinação natural (~15°) para trás, sem balançar a lombar.',
    ],
    errosComuns: [
      'Puxar usando impulso excessivo do tronco ou dobrar os punhos para baixo.',
    ],
  },
  {
    id: 'barra-fixa-assistida',
    nomePt: 'Barra Fixa (Pull-Up / Graviton)',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso',
    musculosSecundarios: ['Trapézio Inferior', 'Bíceps', 'Antebraço'],
    equipamento: 'Barra Fixa / Graviton',
    gifUrl: `${CDN}lats/assisted-pull-up.gif`,
    instrucoesExecucao: [
      'Segure em pegada pronada mais aberta que os ombros, partindo dos braços totalmente estendidos.',
      'Puxe o peito em direção à barra conduzindo o movimento pelos cotovelos.',
      'Desça em 2–3 segundos até o alongamento completo sem despencar.',
    ],
    dicasPostura: [
      'Ative abdômen e glúteos para evitar balanço das pernas.',
    ],
    errosComuns: [
      'Encurtar a amplitude na descida ou projetar o queixo forçando a cervical.',
    ],
  },
  {
    id: 'remada-curvada-barra',
    nomePt: 'Remada Curvada com Barra',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Dorsais e Trapézio Médio',
    musculosSecundarios: ['Romboides', 'Deltoide Posterior', 'Eretores da Espinha'],
    equipamento: 'Barra Livre',
    gifUrl: `${CDN}upper-back/barbell-bent-over-row.gif`,
    instrucoesExecucao: [
      'Com os pés na largura dos ombros, faça flexão de quadril inclinando o tronco a ~45° com coluna neutra.',
      'Puxe a barra em direção à linha do umbigo fechando as escápulas no topo.',
      'Desça controladamente mantendo o ângulo do tronco estável durante toda a série.',
    ],
    dicasPostura: [
      'Mantenha o olhar no chão a ~1,5m à frente para preservar o alinhamento cervical.',
    ],
    errosComuns: [
      'Arredondar a lombar ou levantar o tronco para dar tranco na carga.',
    ],
  },
  {
    id: 'remada-baixa-cabo',
    nomePt: 'Remada Baixa Sentada na Polia',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso e Romboides',
    musculosSecundarios: ['Trapézio Médio', 'Bíceps Braquial'],
    equipamento: 'Polia Baixa / Triângulo',
    gifUrl: `${CDN}upper-back/cable-seated-row.gif`,
    instrucoesExecucao: [
      'Sente-se com joelhos levemente flexionados, peito aberto e coluna ereta.',
      'Puxe o triângulo em direção ao abdômen mantendo os cotovelos próximos ao tronco.',
      'Retorne à frente permitindo leve alongamento escapular sem curvar a lombar.',
    ],
    dicasPostura: [
      'Evite jogar o tronco muito para trás na puxada; deixe as costas trabalharem.',
    ],
    errosComuns: [
      'Encolher os ombros em direção às orelhas durante a puxada.',
    ],
  },
  {
    id: 'remada-unilateral-serrote',
    nomePt: 'Remada Unilateral com Halter (Serrote)',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso (Porção Inferior)',
    musculosSecundarios: ['Romboides', 'Deltoide Posterior', 'Core'],
    equipamento: 'Halter e Banco',
    gifUrl: `${CDN}upper-back/dumbbell-one-arm-bent-over-row.gif`,
    instrucoesExecucao: [
      'Apoie uma mão e joelho no banco (ou em base inclinada firme) mantendo a coluna paralela ao chão.',
      'Conduza o halter em trajetória curva em direção ao bolso lateral do quadril.',
      'Desça controladamente alongando o dorsal sem girar excessivamente o tronco.',
    ],
    dicasPostura: [
      'Pense em puxar o cotovelo para trás e para junto da cintura, não reto para cima.',
    ],
    errosComuns: [
      'Rotacionar o tronco inteiro para compensar carga pesada.',
    ],
  },
  {
    id: 'remada-maquina-articulada',
    nomePt: 'Remada Sentada na Máquina',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Trapézio Médio e Romboides',
    musculosSecundarios: ['Latíssimo do Dorso', 'Deltoide Posterior'],
    equipamento: 'Máquina de Remada',
    gifUrl: `${CDN}upper-back/lever-seated-row.gif`,
    instrucoesExecucao: [
      'Ajuste o apoio torácico para alcançar as manoplas com os braços estendidos.',
      'Puxe retraindo firmemente as escápulas e faça 1 segundo de contração no final.',
      'Controle a volta evitando soltar o peso.',
    ],
    dicasPostura: [
      'Mantenha o peito firme no encosto para isolar o dorso sem roubar com a lombar.',
    ],
    errosComuns: [
      'Descolar o tórax do apoio ao puxar cargas altas.',
    ],
  },
  {
    id: 'hiperextensao-lombar',
    nomePt: 'Extensão Lombar no Banco 45°',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Eretores da Espinha (Lombar)',
    musculosSecundarios: ['Glúteo Máximo', 'Isquiotibiais'],
    equipamento: 'Banco Romano 45°',
    gifUrl: `${CDN}spine/hyperextension-on-bench.gif`,
    instrucoesExecucao: [
      'Apoie a crista ilíaca logo acima da almofada para permitir flexão livre do quadril.',
      'Desça controladamente mantendo a coluna neutra e suba contraindo glúteos e lombares até alinhar o tronco.',
    ],
    dicasPostura: [
      'Pare no alinhamento reto do corpo; não é necessário hiperestender exageradamente para trás.',
    ],
    errosComuns: [
      'Subir dando chicotada na coluna lombar.',
    ],
  },

  // ===================== OMBROS =====================
  {
    id: 'elevacao-lateral-halteres',
    nomePt: 'Elevação Lateral com Halteres',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Lateral (Medial)',
    musculosSecundarios: ['Supraespinhal', 'Trapézio Superior'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}delts/dumbbell-lateral-raise.gif`,
    instrucoesExecucao: [
      'Em pé com tronco firme e leve inclinação frontal (~10°), segure os halteres ao lado do corpo.',
      'Eleve os braços no plano escapular (levemente à frente da linha lateral) até a altura dos ombros.',
      'Controle a descida em 2 a 3 segundos mantendo tensão constante no deltoide lateral.',
    ],
    dicasPostura: [
      'Conduza o movimento pelo cotovelo, mantendo os ombros relaxados e abaixados.',
    ],
    errosComuns: [
      'Balançar o tronco para jogar o peso para cima ou subir acima da linha dos ombros tensionando o trapézio.',
    ],
  },
  {
    id: 'elevacao-lateral-cabo',
    nomePt: 'Elevação Lateral na Polia Baixa',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Lateral',
    musculosSecundarios: ['Deltoide Anterior', 'Supraespinhal'],
    equipamento: 'Polia Baixa Unilateral',
    gifUrl: `${CDN}delts/cable-lateral-raise.gif`,
    instrucoesExecucao: [
      'Posicione a polia na altura do punho ou baixa, fique de lado para a coluna de pesos.',
      'Eleve o braço lateralmente com cotovelo levemente flexionado até a linha do ombro.',
      'Volte devagar aproveitando a tensão contínua do cabo na fase inicial do movimento.',
    ],
    dicasPostura: [
      'Mantenha o tronco imóvel; use a mão livre apenas para estabilizar na estrutura.',
    ],
    errosComuns: [
      'Rodar o punho para cima em excesso ou inclinar demais o corpo.',
    ],
  },
  {
    id: 'desenvolvimento-halteres',
    nomePt: 'Desenvolvimento Sentado com Halteres',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Anterior e Medial',
    musculosSecundarios: ['Tríceps Braquial', 'Trapézio Superior'],
    equipamento: 'Halteres e Banco 80°',
    gifUrl: `${CDN}delts/dumbbell-seated-shoulder-press.gif`,
    instrucoesExecucao: [
      'Sente-se no banco em 80° com lombar apoiada e abdômen firme.',
      'Posicione os halteres na altura das orelhas com cotovelos ligeiramente à frente da linha dos ombros.',
      'Empurre acima da cabeça em arco controlado até quase estender totalmente os braços e desça em 3s.',
    ],
    dicasPostura: [
      'Evite arquear excessivamente a lombar quando a carga ficar pesada.',
    ],
    errosComuns: [
      'Descer pouco ou abrir demais os cotovelos para trás gerando desconforto articular.',
    ],
  },
  {
    id: 'crucifixo-inverso-maquina',
    nomePt: 'Crucifixo Inverso na Máquina (Peck Deck)',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Posterior',
    musculosSecundarios: ['Romboides', 'Trapézio Médio'],
    equipamento: 'Máquina Peck Deck Inverso',
    gifUrl: `${CDN}delts/lever-seated-reverse-fly.gif`,
    instrucoesExecucao: [
      'Apoie o peito no encosto e segure as manoplas com braços quase estendidos na altura dos ombros.',
      'Abra os braços para trás pensando em empurrar as mãos para longe, mantendo os ombros abaixados.',
      'Retorne controladamente sem deixar os pesos encostarem.',
    ],
    dicasPostura: [
      'Evite esmagar exageradamente as escápulas no final para manter o foco no deltoide posterior.',
    ],
    errosComuns: [
      'Elevar os ombros e recrutar excessivamente o trapézio superior.',
    ],
  },
  {
    id: 'elevacao-frontal-halteres',
    nomePt: 'Elevação Frontal com Halteres',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Anterior',
    musculosSecundarios: ['Peitoral Superior', 'Serrátil Anterior'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}delts/dumbbell-front-raise.gif`,
    instrucoesExecucao: [
      'Segure os halteres à frente das coxas em pegada pronada ou neutra.',
      'Eleve os braços controladamente até a altura dos ombros com o core travado.',
      'Desça em 2–3 segundos evitando qualquer impulso lombar.',
    ],
    dicasPostura: [
      'Mantenha leve flexão nos cotovelos e ombros estabilizados.',
    ],
    errosComuns: [
      'Balançar o quadril para impulsionar a subida.',
    ],
  },
  {
    id: 'encolhimento-halteres',
    nomePt: 'Encolhimento de Ombros com Halteres',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Trapézio Superior',
    musculosSecundarios: ['Levantador da Escápula', 'Antebraços'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}traps/dumbbell-shrug.gif`,
    instrucoesExecucao: [
      'Em pé com os halteres ao lado do corpo, eleve os ombros verticalmente em direção às orelhas.',
      'Segure 1 segundo no topo e desça alongando completamente o trapézio.',
    ],
    dicasPostura: [
      'Movimento estritamente vertical — não precisa girar os ombros em círculos.',
    ],
    errosComuns: [
      'Dobrar os cotovelos tentando puxar com os bíceps.',
    ],
  },

  // ===================== BÍCEPS =====================
  {
    id: 'rosca-direta-barra-w',
    nomePt: 'Rosca Direta com Barra W',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial',
    musculosSecundarios: ['Braquial', 'Braquiorradial'],
    equipamento: 'Barra W (EZ)',
    gifUrl: `${CDN}biceps/ez-barbell-curl.gif`,
    instrucoesExecucao: [
      'Segure a barra W na angulação anatômica com os cotovelos posicionados ao lado do tronco.',
      'Flexione os cotovelos elevando a barra até a contração máxima sem projetar os ombros à frente.',
      'Controle a fase excêntrica em 3 segundos até estender quase completamente os braços.',
    ],
    dicasPostura: [
      'A barra W reduz o estresse sobre punhos e antebraços comparado à barra reta.',
    ],
    errosComuns: [
      'Usar impulso da lombar ou levantar os cotovelos alto demais.',
    ],
  },
  {
    id: 'rosca-alternada-halteres',
    nomePt: 'Rosca Alternada com Halteres',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial (Supinação)',
    musculosSecundarios: ['Braquial', 'Antebraço'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}biceps/dumbbell-alternate-biceps-curl.gif`,
    instrucoesExecucao: [
      'Inicie em pegada neutra ao lado do corpo e gire a palma para cima (supinação) enquanto flexiona o cotovelo.',
      'Contraia firme no topo por 1 segundo e desça devagar antes de alternar o braço.',
    ],
    dicasPostura: [
      'Mantenha o tronco firme sem inclinar lateralmente para levantar o halter.',
    ],
    errosComuns: [
      'Girar o punho tarde demais ou soltar a descida rápido.',
    ],
  },
  {
    id: 'rosca-martelo-halteres',
    nomePt: 'Rosca Martelo com Halteres',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Braquial e Braquiorradial',
    musculosSecundarios: ['Bíceps Braquial (Cabeça Longa)'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}biceps/dumbbell-hammer-curl.gif`,
    instrucoesExecucao: [
      'Segure os halteres com as palmas voltadas uma para a outra (pegada neutra) durante todo o movimento.',
      'Eleve até o antebraço comprimir contra o bíceps e desça com controle em 2–3 segundos.',
    ],
    dicasPostura: [
      'Excelente para construir espessura do braço e força de antebraço.',
    ],
    errosComuns: [
      'Abrir os cotovelos para fora durante a subida.',
    ],
  },
  {
    id: 'rosca-inclinada-banco',
    nomePt: 'Rosca Inclinada no Banco 45°',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial (Cabeça Longa)',
    musculosSecundarios: ['Braquial'],
    equipamento: 'Halteres e Banco 45°',
    gifUrl: `${CDN}biceps/dumbbell-incline-biceps-curl.gif`,
    instrucoesExecucao: [
      'Sente-se recostado no banco a 45° deixando os braços caírem verticalmente atrás da linha do tronco.',
      'Flexione mantendo os cotovelos apontados para o chão para maximizar o alongamento da cabeça longa.',
    ],
    dicasPostura: [
      'Use carga moderada — a posição alongada aumenta muito o recrutamento muscular.',
    ],
    errosComuns: [
      'Puxar os cotovelos para frente perdendo o alongamento do bíceps.',
    ],
  },
  {
    id: 'rosca-scott-maquina',
    nomePt: 'Rosca Scott na Máquina',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial (Cabeça Curta)',
    musculosSecundarios: ['Braquial'],
    equipamento: 'Máquina Scott',
    gifUrl: `${CDN}biceps/lever-preacher-curl.gif`,
    instrucoesExecucao: [
      'Ajuste o banco para que as axilas fiquem confortavelmente encaixadas no topo do apoio.',
      'Flexione com controle até o pico de contração e desça devagar sem hiperestender o cotovelo no final.',
    ],
    dicasPostura: [
      'Mantenha os punhos alinhados evitando dobrá-los para trás.',
    ],
    errosComuns: [
      'Levantar o quadril do assento para roubar na fase inicial.',
    ],
  },

  // ===================== TRÍCEPS =====================
  {
    id: 'triceps-corda-polia',
    nomePt: 'Tríceps Corda na Polia Alta',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial (Cabeça Lateral e Medial)',
    musculosSecundarios: ['Ancôneo'],
    equipamento: 'Polia Alta com Corda',
    gifUrl: `${CDN}triceps/cable-pushdown-with-rope-attachment.gif`,
    instrucoesExecucao: [
      'Incline levemente o tronco, fixe os cotovelos ao lado das costelas e segure as pontas da corda.',
      'Estenda os cotovelos empurrando para baixo e abrindo suavemente a corda no final com 1s de contração.',
      'Suba controladamente até cerca de 90°–100° de flexão sem mover o ombro.',
    ],
    dicasPostura: [
      'Úmero travado ao lado do corpo durante toda a repetição.',
    ],
    errosComuns: [
      'Abrir os cotovelos para fora ou jogar o peso do corpo sobre a corda.',
    ],
  },
  {
    id: 'triceps-frances-cabo',
    nomePt: 'Tríceps Francês na Polia (Corda Acima da Cabeça)',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial (Cabeça Longa)',
    musculosSecundarios: ['Cabeça Medial e Lateral'],
    equipamento: 'Polia com Corda',
    gifUrl: `${CDN}triceps/cable-overhead-triceps-extension-rope-attachment.gif`,
    instrucoesExecucao: [
      'De costas para a polia em base alternada estável, posicione os braços acima e à frente da cabeça.',
      'Flexione os cotovelos levando a corda atrás da cabeça para alongamento máximo da cabeça longa.',
      'Estenda completamente os cotovelos mantendo os braços alinhados.',
    ],
    dicasPostura: [
      'Mantenha o abdômen contraído para evitar hiperextensão da lombar.',
    ],
    errosComuns: [
      'Deixar os cotovelos abrirem excessivamente para os lados.',
    ],
  },
  {
    id: 'triceps-testa-barra-w',
    nomePt: 'Tríceps Testa com Barra W',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial (Cabeça Longa e Medial)',
    musculosSecundarios: ['Ancôneo'],
    equipamento: 'Barra W e Banco Reto',
    gifUrl: `${CDN}triceps/ez-bar-lying-close-grip-triceps-extension-behind-head.gif`,
    instrucoesExecucao: [
      'Deite-se no banco com os braços levemente inclinados para trás (~15°) para tensão constante.',
      'Flexione os cotovelos descendo a barra em direção ao topo/atrás da cabeça em 3 segundos.',
      'Estenda os cotovelos com firmeza retornando à posição inicial.',
    ],
    dicasPostura: [
      'Descer ligeiramente atrás da linha da testa aumenta o alongamento da cabeça longa e poupa o cotovelo.',
    ],
    errosComuns: [
      'Abrir os cotovelos demais ou transformar o exercício em um pull-over.',
    ],
  },
  {
    id: 'triceps-unilateral-cabo',
    nomePt: 'Tríceps Unilateral na Polia',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial',
    musculosSecundarios: ['Estabilizadores do Ombro'],
    equipamento: 'Polia Alta Unilateral',
    gifUrl: `${CDN}triceps/cable-one-arm-tricep-pushdown.gif`,
    instrucoesExecucao: [
      'Segure o pegador unilateral com o cotovelo fixo ao lado do tronco.',
      'Estenda completamente o braço até a contração máxima e retorne devagar.',
    ],
    dicasPostura: [
      'Ideal para corrigir assimetrias de força entre o braço direito e o esquerdo.',
    ],
    errosComuns: [
      'Girar o ombro para dentro ao empurrar a carga.',
    ],
  },

  // ===================== QUADRÍCEPS =====================
  {
    id: 'agachamento-livre-barra',
    nomePt: 'Agachamento Livre com Barra',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps e Glúteo Máximo',
    musculosSecundarios: ['Adutores', 'Eretores da Espinha', 'Core'],
    equipamento: 'Barra Livre e Rack',
    gifUrl: `${CDN}glutes/barbell-full-squat.gif`,
    instrucoesExecucao: [
      'Apoie a barra sobre o trapézio, pés na largura dos ombros com pontas levemente abertas (~15°–30°).',
      'Inspire profundo travando o abdômen (bracing) e desça flexionando quadril e joelhos simultaneamente.',
      'Alcance a máxima profundidade mantendo calcanhares colados no chão e lombar neutra.',
      'Empurre o chão com força retornando ao topo sem perder o alinhamento dos joelhos.',
    ],
    dicasPostura: [
      'Pense no pé em "tripé" (calcanhar, base do dedão e base do dedinho pressionando o solo).',
    ],
    errosComuns: [
      'Valgo dinâmico (joelhos fechando para dentro na subida) ou tirar os calcanhares do chão.',
    ],
  },
  {
    id: 'leg-press-45',
    nomePt: 'Leg Press 45°',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps Femoral',
    musculosSecundarios: ['Glúteo Máximo', 'Adutores'],
    equipamento: 'Máquina Leg Press 45°',
    gifUrl: `${CDN}glutes/sled-45-leg-press-side-pov.gif`,
    instrucoesExecucao: [
      'Apoie totalmente lombar e glúteos no encosto; posicione os pés na plataforma na largura do quadril.',
      'Desça controladamente até próximo de 90°–110° de flexão de joelho sem descolar a lombar do banco.',
      'Empurre a plataforma estendendo as pernas sem travar (hiperestender) os joelhos no topo.',
    ],
    dicasPostura: [
      'Segure firme nas alças laterais puxando o quadril contra o assento.',
    ],
    errosComuns: [
      'Descer além da mobilidade e enrolar a lombar saindo do encosto.',
    ],
  },
  {
    id: 'agachamento-hack',
    nomePt: 'Agachamento Hack Machine',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps (Ênfase Vasto Lateral/Medial)',
    musculosSecundarios: ['Glúteo Máximo'],
    equipamento: 'Máquina Hack Squat',
    gifUrl: `${CDN}glutes/sled-hack-squat.gif`,
    instrucoesExecucao: [
      'Encaixe os ombros sob as almofadas e mantenha costas e quadril firmes contra o carrinho.',
      'Desça em 3 segundos permitindo avanço natural dos joelhos sobre os pés para máxima flexão de joelho.',
      'Suba com controle mantendo tensão contínua no quadríceps.',
    ],
    dicasPostura: [
      'Excelente máquina para hipertrofia segura de quadríceps com alta sobrecarga.',
    ],
    errosComuns: [
      'Tirar os calcanhares da plataforma ou travar os joelhos no topo.',
    ],
  },
  {
    id: 'cadeira-extensora',
    nomePt: 'Cadeira Extensora',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Reto Femoral e Vastos do Quadríceps',
    musculosSecundarios: ['Sartório'],
    equipamento: 'Máquina Extensora',
    gifUrl: `${CDN}quads/lever-leg-extension.gif`,
    instrucoesExecucao: [
      'Alinhe o eixo de rotação da máquina com o eixo dos seus joelhos e apoie o rolo acima dos tornozelos.',
      'Estenda os joelhos até o topo segurando 1 segundo de contração isométrica firme.',
      'Desça controlando em 2–3 segundos sem deixar as placas baterem.',
    ],
    dicasPostura: [
      'Mantenha o quadril pressionado contra o assento segurando nas alças laterais.',
    ],
    errosComuns: [
      'Chutar a carga usando impulso e soltar a descida sem controle.',
    ],
  },
  {
    id: 'afundo-passada-halteres',
    nomePt: 'Afundo / Avanço com Halteres',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps e Glúteo Máximo',
    musculosSecundarios: ['Isquiotibiais', 'Estabilizadores do Quadril'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}glutes/dumbbell-contralateral-forward-lunge.gif`,
    instrucoesExecucao: [
      'Em base afastada na largura do quadril (como trilhos de trem, não em linha única), desça o joelho de trás em direção ao solo.',
      'Empurre pelo pé da frente subindo com tronco estável e joelho alinhado à ponta do pé.',
    ],
    dicasPostura: [
      'Incline levemente o tronco à frente se quiser mais ênfase em glúteo, ou mantenha mais ereto para foco em quadríceps.',
    ],
    errosComuns: [
      'Posicionar um pé exatamente atrás do outro, perdendo equilíbrio lateral.',
    ],
  },

  // ===================== POSTERIORES =====================
  {
    id: 'mesa-flexora',
    nomePt: 'Mesa Flexora (Deitado)',
    grupoMuscular: 'Posteriores',
    musculoPrimario: 'Isquiotibiais (Bíceps Femoral e Semitendíneo)',
    musculosSecundarios: ['Gastrocnêmio (Panturrilha)'],
    equipamento: 'Máquina Mesa Flexora',
    gifUrl: `${CDN}hamstrings/lever-lying-leg-curl.gif`,
    instrucoesExecucao: [
      'Deite-se alinhando o eixo dos joelhos à borda do banco e posicione o rolo sobre os tendões de Aquiles.',
      'Pressione o quadril firmemente contra o banco e flexione os joelhos trazendo o rolo em direção aos glúteos.',
      'Segure 1 segundo no topo e desça em 3 segundos controlados.',
    ],
    dicasPostura: [
      'Manter o quadril colado ao banco impede que a lombar roube o movimento.',
    ],
    errosComuns: [
      'Levantar o quadril do banco durante a flexão.',
    ],
  },
  {
    id: 'cadeira-flexora',
    nomePt: 'Cadeira Flexora (Sentado)',
    grupoMuscular: 'Posteriores',
    musculoPrimario: 'Isquiotibiais (Maior Alongamento)',
    musculosSecundarios: ['Gastrocnêmio'],
    equipamento: 'Máquina Cadeira Flexora',
    gifUrl: `${CDN}hamstrings/lever-seated-leg-curl.gif`,
    instrucoesExecucao: [
      'Trave bem o rolo sobre as coxas e alinhe o eixo da máquina com os joelhos.',
      'Puxe o rolo inferior para baixo e para trás com máxima amplitude, segurando 1s na contração.',
      'Retorne devagar aproveitando o forte alongamento dos isquiotibiais com o quadril flexionado.',
    ],
    dicasPostura: [
      'Estudos biomecânicos mostram excelente hipertrofia de posteriores na flexora sentada pelo maior alongamento.',
    ],
    errosComuns: [
      'Deixar a trava da coxa frouxa ou encurtar a fase final da flexão.',
    ],
  },
  {
    id: 'stiff-barra',
    nomePt: 'Stiff / Levantamento Terra Romeno (RDL)',
    grupoMuscular: 'Posteriores',
    musculoPrimario: 'Isquiotibiais e Glúteo Máximo',
    musculosSecundarios: ['Eretores da Espinha', 'Dorsais (Estabilização)'],
    equipamento: 'Barra Livre',
    gifUrl: `${CDN}glutes/barbell-romanian-deadlift.gif`,
    instrucoesExecucao: [
      'Com os joelhos suavemente destravados (~15°) e barra raspando nas coxas, empurre o quadril para trás.',
      'Desça mantendo as costas totalmente retas até sentir forte alongamento dos posteriores (geralmente abaixo do joelho).',
      'Retorne impulsionando o quadril para frente e contraindo os glúteos no topo.',
    ],
    dicasPostura: [
      'A barra deve permanecer colada às pernas durante todo o trajeto para proteger a lombar.',
    ],
    errosComuns: [
      'Arredondar a coluna para tentar encostar a barra no chão.',
    ],
  },

  // ===================== GLÚTEOS =====================
  {
    id: 'elevacao-pelvica-barra',
    nomePt: 'Elevação Pélvica com Barra (Hip Thrust)',
    grupoMuscular: 'Glúteos',
    musculoPrimario: 'Glúteo Máximo',
    musculosSecundarios: ['Isquiotibiais', 'Quadríceps', 'Core'],
    equipamento: 'Barra, Almofada e Banco',
    gifUrl: `${CDN}glutes/barbell-glute-bridge-two-legs-on-bench-male.gif`,
    instrucoesExecucao: [
      'Apoie a base das escápulas no banco, barra acolchoada sobre o quadril e pés posicionados para formar 90° nos joelhos no topo.',
      'Eleve o quadril realizando leve retroversão pélvica e segure 1 segundo de contração máxima de glúteos.',
      'Desça de forma controlada mantendo o queixo levemente recolhido (olhar à frente).',
    ],
    dicasPostura: [
      'Mantenha as costelas fechadas — suba usando o glúteo, sem hiperestender a lombar.',
    ],
    errosComuns: [
      'Jogar a cabeça para trás e arquear a lombar ao finalizar a extensão.',
    ],
  },
  {
    id: 'rdl-halteres-gluteo',
    nomePt: 'Terra Romeno com Halteres (Foco Glúteos)',
    grupoMuscular: 'Glúteos',
    musculoPrimario: 'Glúteo Máximo e Isquiotibiais',
    musculosSecundarios: ['Eretores da Espinha', 'Core'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}glutes/dumbbell-romanian-deadlift.gif`,
    instrucoesExecucao: [
      'Segure os halteres próximos às coxas, ative dorsais e empurre o quadril para trás flexionando levemente os joelhos.',
      'Ao atingir o limite do quadril sem curvar a lombar, suba contraindo firmemente os glúteos.',
    ],
    dicasPostura: [
      'Excelente opção unilateral ou bilateral com máxima liberdade de pegada.',
    ],
    errosComuns: [
      'Afastar os halteres da linha das pernas, aumentando torque lombar.',
    ],
  },
  {
    id: 'cadeira-abdutora',
    nomePt: 'Cadeira Abdutora',
    grupoMuscular: 'Glúteos',
    musculoPrimario: 'Glúteo Médio e Máximo (Fibras Superiores)',
    musculosSecundarios: ['Tensor da Fáscia Lata'],
    equipamento: 'Máquina Abdutora',
    gifUrl: `${CDN}abductors/lever-seated-hip-abduction.gif`,
    instrucoesExecucao: [
      'Sente-se firme (tronco ereto ou levemente inclinado à frente com coluna neutra).',
      'Afaste os joelhos com controle, segure 1 segundo na abertura máxima e retorne devagar.',
    ],
    dicasPostura: [
      'Concentre a força na lateral do glúteo sem bater as placas no retorno.',
    ],
    errosComuns: [
      'Executar repetições curtas e aceleradas usando apenas balanço.',
    ],
  },

  // ===================== PANTURRILHAS =====================
  {
    id: 'panturrilha-em-pe',
    nomePt: 'Panturrilha em Pé (Gêmeos)',
    grupoMuscular: 'Panturrilhas',
    musculoPrimario: 'Gastrocnêmio (Cabeça Medial e Lateral)',
    musculosSecundarios: ['Sóleo'],
    equipamento: 'Máquina ou Step com Carga',
    gifUrl: `${CDN}calves/barbell-standing-calf-raise.gif`,
    instrucoesExecucao: [
      'Apoie a parte anterior dos pés na borda do step com joelhos quase estendidos.',
      'Desça os calcanhares até o alongamento máximo e faça uma pausa real de 2 segundos embaixo.',
      'Suba o mais alto possível contraindo no pico por 1 segundo.',
    ],
    dicasPostura: [
      'A pausa de 2 segundos no alongamento anula o efeito mola do tendão de Aquiles e multiplica o estímulo muscular.',
    ],
    errosComuns: [
      'Fazer repetições rápidas quicando no fundo do movimento.',
    ],
  },
  {
    id: 'panturrilha-sentada',
    nomePt: 'Panturrilha Sentada (Sóleo)',
    grupoMuscular: 'Panturrilhas',
    musculoPrimario: 'Sóleo',
    musculosSecundarios: ['Gastrocnêmio'],
    equipamento: 'Máquina Panturrilha Sentada',
    gifUrl: `${CDN}calves/lever-seated-calf-raise.gif`,
    instrucoesExecucao: [
      'Com os joelhos flexionados a 90° sob o apoio, desça completamente os calcanhares pausando 2 segundos.',
      'Suba estendendo o tornozelo ao máximo e controlando a descida.',
    ],
    dicasPostura: [
      'Complementa a panturrilha em pé trabalhando profundamente o músculo sóleo.',
    ],
    errosComuns: [
      'Usar carga excessiva e perder metade da amplitude.',
    ],
  },

  // ===================== ABDÔMEN =====================
  {
    id: 'abdominal-cabo-ajoelhado',
    nomePt: 'Abdominal na Polia Alta (Crunch Cabo)',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Reto Abdominal',
    musculosSecundarios: ['Oblíquos Externos'],
    equipamento: 'Polia Alta com Corda',
    gifUrl: `${CDN}abs/cable-kneeling-crunch.gif`,
    instrucoesExecucao: [
      'Ajoelhe-se mantendo o quadril fixo e segure a corda junto às laterais da cabeça.',
      'Enrole a coluna torácica aproximando as costelas da pelve enquanto solta o ar.',
      'Retorne controladamente sem sentar nos calcanhares.',
    ],
    dicasPostura: [
      'Permite progressão real de carga no abdômen assim como qualquer outro músculo.',
    ],
    errosComuns: [
      'Apenas flexionar o quadril para baixo com as costas retas em vez de flexionar a coluna.',
    ],
  },
  {
    id: 'elevacao-pernas-barra',
    nomePt: 'Elevação de Pernas na Barra Fixa',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Reto Abdominal (Infra) e Flexores do Quadril',
    musculosSecundarios: ['Oblíquos', 'Antebraços'],
    equipamento: 'Barra Fixa ou Paralela',
    gifUrl: `${CDN}abs/hanging-leg-raise.gif`,
    instrucoesExecucao: [
      'Pendure-se estabilizando o tronco sem balançar.',
      'Eleve as pernas (ou joelhos dobrados) fazendo retroversão da pelve no topo para recrutar o reto abdominal.',
      'Desça devagar freando qualquer balanço.',
    ],
    dicasPostura: [
      'O segredo está em enrolar o quadril para cima no topo, não apenas levantar as pernas.',
    ],
    errosComuns: [
      'Usar embalo para jogar as pernas para cima.',
    ],
  },
  {
    id: 'prancha-isometrica',
    nomePt: 'Prancha Abdominal Isométrica',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Transverso do Abdômen e Core Profundo',
    musculosSecundarios: ['Reto Abdominal', 'Glúteos', 'Serrátil Anterior'],
    equipamento: 'Peso Corporal',
    gifUrl: `${CDN}abs/front-plank-with-twist.gif`,
    instrucoesExecucao: [
      'Apoie os antebraços abaixo dos ombros, contraia fortemente glúteos e abdômen puxando o umbigo para dentro.',
      'Mantenha o corpo em linha reta dos ombros aos tornozelos respirando de forma controlada.',
    ],
    dicasPostura: [
      'Mantenha leve retroversão pélvica (encaixe do quadril) para proteger 100% a lombar.',
    ],
    errosComuns: [
      'Deixar a lombar afundar ou subir demais o quadril formando um "V".',
    ],
  },
  {
    id: 'abdominal-supra-solo',
    nomePt: 'Abdominal Supra no Solo (Crunch)',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Reto Abdominal',
    musculosSecundarios: ['Oblíquos'],
    equipamento: 'Colchonete / Peso Corporal',
    gifUrl: `${CDN}abs/crunch-floor.gif`,
    instrucoesExecucao: [
      'Deite-se com joelhos flexionados e pés apoiados, mãos leves atrás da cabeça ou cruzadas no peito.',
      'Tire as escápulas do chão aproximando as costelas do quadril enquanto expira totalmente.',
      'Desça devagar sem puxar o pescoço.',
    ],
    dicasPostura: [
      'Mantenha um espaço de um punho entre o queixo e o peito.',
    ],
    errosComuns: [
      'Puxar a cabeça com as mãos forçando a coluna cervical.',
    ],
  },
];

export function findLibraryExercise(
  idOrName?: string
): ExerciseLibraryItem | undefined {
  if (!idOrName) return undefined;
  const clean = idOrName.trim().toLowerCase();
  const exact = EXERCISE_LIBRARY.find(
    (ex) => ex.id === clean || ex.nomePt.toLowerCase() === clean
  );
  if (exact) return exact;

  // Fuzzy match por palavras-chave relevantes em português (ótimo para treinos importados!)
  const tokens = clean
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3 && !['com', 'para', 'barra', 'polia'].includes(t));

  if (tokens.length === 0) return undefined;

  let best: ExerciseLibraryItem | undefined;
  let bestScore = 0;

  for (const ex of EXERCISE_LIBRARY) {
    const normalizedName = ex.nomePt
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    let score = 0;
    for (const token of tokens) {
      if (normalizedName.includes(token)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = ex;
    }
  }
  return bestScore >= 1 ? best : undefined;
}
