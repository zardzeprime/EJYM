import type { ExerciseLibraryItem, MuscleGroup } from '../types/app.ts';
import { EXTENDED_EXERCISES } from './exerciseLibraryExtended.ts';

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
 * Biblioteca de Exercícios EJYM (by EJ Consultoria) — V3.2
 * 135 exercícios completos (pesos livres, polias e máquinas modernas de academia)
 * com GIFs animados reais 100% validados (HTTP 200 + image/gif), explicação prática e biomecânica.
 */
const CORE_EXERCISES: ExerciseLibraryItem[] = [
  // ===================== PEITO (12) =====================
  {
    id: 'supino-inclinado-halteres',
    nomePt: 'Supino Inclinado com Halteres',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Superior (Porção Clavicular)',
    musculosSecundarios: ['Deltoide Anterior', 'Tríceps Braquial'],
    equipamento: 'Halteres e Banco 30°',
    gifUrl: `${CDN}pectorals/dumbbell-incline-bench-press.gif`,
    explicacaoPratica:
      'Regule o banco em 30° (não muito em pé), apoie bem as costas e encaixe os ombros para trás e para baixo no encosto — não desencoste os ombros ao empurrar os halteres para cima. Desça controlando com os cotovelos levemente fechados (~45° em relação ao tronco, nunca abertos em 90°) até a linha do peitoral superior e empurre em arco firme sem bater um halter no outro.',
    biomecanicaTecnica:
      'Movimento multiarticular predominante no plano transversal/sagital inclinado: realiza flexão e adução horizontal do ombro (agonistas: peitoral maior — ênfase na porção clavicular — e deltoide anterior), associadas à extensão de cotovelo (sinergista: tríceps braquial), com estabilização escapular isométrica em retração e depressão.',
    instrucoesExecucao: [
      'Ajuste o banco em 30° com pés firmes no chão e escápulas travadas no encosto.',
      'Desça em 2–3 segundos mantendo punhos empilhados diretamente sobre os cotovelos.',
      'Empurre para cima mantendo tensão contínua no peitoral superior sem projetar os ombros.',
    ],
    dicasPostura: [
      'Inspire na descida (excêntrica) e expire durante a subida (concêntrica).',
    ],
    errosComuns: [
      'Abrir os cotovelos em 90° ou inclinar o banco a 45°+, transferindo a sobrecarga para o ombro anterior.',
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
    explicacaoPratica:
      'Deite-se apoiando bem as costas e mantenha as escápulas (ombros) firmes encostadas no banco durante todo o movimento — não desencoste os ombros ao empurrar o peso para cima. Alinhe os cotovelos na direção da linha do peitoral (levemente fechados, sem abrir em 90°) para ativar o peito ao máximo e proteger a articulação.',
    biomecanicaTecnica:
      'Movimento multiarticular predominante no plano transversal/sagital: realiza adução horizontal e flexão do ombro (agonistas: peitoral maior — porções esternocostal e clavicular — e deltoide anterior), associadas à extensão de cotovelo (sinergista: tríceps braquial), com estabilização escapular isométrica.',
    instrucoesExecucao: [
      'Olhos alinhados sob a barra, pés firmes no solo e leve arco torácico natural sem tirar os glúteos do banco.',
      'Desça a barra de forma controlada até tocar suavemente a linha média/inferior do peitoral.',
      'Empurre com potência em leve arco diagonal em direção à linha dos ombros.',
    ],
    dicasPostura: [
      'Faça bracing abdominal antes de destravar a barra e mantenha os punhos neutros.',
    ],
    errosComuns: [
      'Quicar a barra no peito para ganhar impulso ou desencostar o quadril do banco.',
    ],
  },
  {
    id: 'supino-inclinado-barra',
    nomePt: 'Supino Inclinado com Barra',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Superior (Clavicular)',
    musculosSecundarios: ['Deltoide Anterior', 'Tríceps Braquial'],
    equipamento: 'Barra Livre e Banco Inclinado',
    gifUrl: `${CDN}pectorals/barbell-incline-bench-press.gif`,
    explicacaoPratica:
      'Apoie os pés com firmeza no chão, feche as escápulas contra o encosto e segure a barra pouco além da largura dos ombros. Desça a barra em controle até a região logo abaixo da clavícula mantendo os cotovelos ligeiramente à frente da barra, e suba sem descolar os ombros do banco.',
    biomecanicaTecnica:
      'Exercício multiarticular em cadeia cinética aberta no plano sagital/transversal: combina flexão e adução horizontal glenoumeral (agonista principal: fibras claviculares do peitoral maior; sinergista anterior: deltoide anterior) com extensão de cotovelo pelo tríceps braquial.',
    instrucoesExecucao: [
      'Retraia as escápulas e mantenha o peito elevado durante todo o percurso.',
      'Desça controlando em 3 segundos até a porção superior do peitoral.',
      'Empurre firme sem perder a estabilidade dos ombros contra o banco.',
    ],
    dicasPostura: [
      'Mantenha os antebraços verticais no ponto mais baixo do movimento.',
    ],
    errosComuns: [
      'Descer a barra muito perto do pescoço com cotovelos abertos em excesso.',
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
    explicacaoPratica:
      'Regule a altura do assento para que as pegadas fiquem exatamente na linha média do peito (nunca na altura do pescoço). Cole as costas e os ombros no encosto e empurre para frente pensando em aproximar os bíceps do peito, parando um pouco antes de travar os cotovelos para não tirar a tensão do músculo.',
    biomecanicaTecnica:
      'Movimento multiarticular guiado com perfil de resistência convergente no plano transversal: executa adução horizontal da articulação glenoumeral (peitoral maior esternocostal e deltoide anterior) acoplada à extensão de cotovelo (tríceps braquial), reduzindo demanda estabilizadora para maximizar recrutamento motor próximo à falha.',
    instrucoesExecucao: [
      'Ajuste o banco alinhando as manoplas ao meio do peitoral e firme os pés no solo.',
      'Empurre mantendo escápulas apoiadas no encosto e sem projetar os ombros à frente.',
      'Retorne em 2–3 segundos até o alongamento confortável sem bater as placas.',
    ],
    dicasPostura: [
      'Ótima máquina para progredir carga com segurança e alta estabilidade.',
    ],
    errosComuns: [
      'Banco baixo demais (eleva os ombros) ou projetar os ombros à frente no final da empurrada.',
    ],
  },
  {
    id: 'supino-inclinado-maquina',
    nomePt: 'Supino Inclinado Articulado (Máquina)',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Superior (Clavicular)',
    musculosSecundarios: ['Deltoide Anterior', 'Tríceps Braquial'],
    equipamento: 'Máquina Articulada Inclinada',
    gifUrl: `${CDN}pectorals/lever-incline-chest-press.gif`,
    explicacaoPratica:
      'Ajuste o assento para que as alças fiquem na altura da linha superior do peitoral. Pressione o tronco e a cabeça contra o encosto, mantenha os cotovelos levemente abaixo da linha dos ombros e empurre para cima e para frente de forma fluida, controlando bem a descida para sentir o peitoral superior alongar.',
    biomecanicaTecnica:
      'Padrão de empurrada inclinada guiada: promove flexão de ombro associada à adução horizontal convergente (agonista: porção clavicular do peitoral maior e deltoide anterior) e extensão de cotovelo (tríceps braquial), com curva de torque constante na fase concêntrica.',
    instrucoesExecucao: [
      'Regule o banco para alinhar as manoplas ao peitoral superior.',
      'Mantenha ombros deprimidos e cotovelos abaixo da linha dos ombros.',
      'Execute a descida em 3 segundos sem perder a tensão muscular no fundo.',
    ],
    dicasPostura: [
      'Evite tirar o glúteo do assento para tentar empurrar cargas acima do controle.',
    ],
    errosComuns: [
      'Encolher o trapézio em direção às orelhas durante o empurrão.',
    ],
  },
  {
    id: 'supino-declinado-maquina',
    nomePt: 'Supino Declinado Articulado (Máquina)',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Inferior (Porção Abdominal)',
    musculosSecundarios: ['Peitoral Esternocostal', 'Tríceps Braquial'],
    equipamento: 'Máquina Declinada',
    gifUrl: `${CDN}pectorals/lever-decline-chest-press.gif`,
    explicacaoPratica:
      'Ajuste o assento de modo que as pegadas saiam da linha inferior do peito. Mantenha o peito alto, ombros encaixados no encosto e empurre para baixo e para frente acompanhando o arco natural da máquina, segurando 1 segundo na contração antes de voltar devagar.',
    biomecanicaTecnica:
      'Padrão multiarticular com vetor descendente: enfatiza adução horizontal e extensão parcial do ombro (recrutamento prioritário das fibras inferiores/abdominais e esternocostais do peitoral maior) combinada à extensão de cotovelo (tríceps braquial).',
    instrucoesExecucao: [
      'Apoie totalmente costas e escápulas no encosto.',
      'Empurre acompanhando o vetor descendente da alavanca sem travar cotovelos.',
      'Retorne controlando o peso até o alongamento completo do peitoral.',
    ],
    dicasPostura: [
      'O vetor declinado reduz estresse na porção anterior do ombro e maximiza a alavanca do peitoral.',
    ],
    errosComuns: [
      'Descolar as costas do encosto no fim da empurrada.',
    ],
  },
  {
    id: 'peck-deck-voador',
    nomePt: 'Peck Deck / Voador (Máquina)',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Maior (Fibras Mediais)',
    musculosSecundarios: ['Deltoide Anterior', 'Bíceps (Cabeça Curta)'],
    equipamento: 'Máquina Peck Deck / Voador',
    gifUrl: `${CDN}pectorals/lever-seated-fly.gif`,
    explicacaoPratica:
      'Regule o banco para que as mãos fiquem na mesma linha do meio do peito e destrave a amplitude até um ponto confortável para os ombros. Mantenha o peito aberto, cotovelos levemente dobrados e pense em juntar os cotovelos na frente do corpo — não apenas as mãos — segurando 1 segundo no centro antes de abrir devagar.',
    biomecanicaTecnica:
      'Exercício monoarticular de isolamento no plano transversal: executa adução horizontal pura da articulação glenoumeral (agonista: peitoral maior em toda a extensão de fibras; sinergista: deltoide anterior) com torque contínuo fornecido pelo sistema de polia/came, eliminando o ponto morto gravitacional dos halteres.',
    instrucoesExecucao: [
      'Apoie costas firmes no encosto com peito estufado e ombros abaixados.',
      'Feche os braços em arco suave até as mãos quase se tocarem à frente do esterno.',
      'Abra controladamente em 2–3 segundos sem jogar o ombro para trás além da sua mobilidade.',
    ],
    dicasPostura: [
      'Mantenha o ângulo dos cotovelos fixo do início ao fim da série.',
    ],
    errosComuns: [
      'Encolher os ombros ou dobrar demais os braços transformando o voador em supino.',
    ],
  },
  {
    id: 'crucifixo-cabo-polia',
    nomePt: 'Cross Over Médio (Polia)',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Maior (Fibras Mediais)',
    musculosSecundarios: ['Deltoide Anterior', 'Bíceps (Estabilizador)'],
    equipamento: 'Polia Dupla / Cross Over',
    gifUrl: `${CDN}pectorals/cable-middle-fly.gif`,
    explicacaoPratica:
      'Coloque as polias na altura do peito, dê um passo à frente para estabilizar o corpo e incline levemente o tronco. Com os cotovelos semiflexionados em posição fixa, feche os braços à frente do peito como se estivesse abraçando um tronco largo, segure 1 segundo apertando o peitoral e abra devagar sem deixar o cabo puxar seus ombros para trás.',
    biomecanicaTecnica:
      'Movimento monoarticular no plano transversal sob tensão constante do cabo: realiza adução horizontal do ombro (peitoral maior porção esternocostal e deltoide anterior), mantendo braço de momento eficiente tanto na fase alongada quanto no pico de encurtamento.',
    instrucoesExecucao: [
      'Posicione as polias na linha do peito e mantenha uma perna à frente para firmeza.',
      'Aproxime os braços à frente do esterno mantendo os cotovelos levemente flexionados.',
      'Retorne controlando até a linha do tronco com peito aberto.',
    ],
    dicasPostura: [
      'Foque em trazer os cotovelos em direção à linha média do corpo.',
    ],
    errosComuns: [
      'Balançar o tronco para frente e para trás para puxar peso excessivo.',
    ],
  },
  {
    id: 'crossover-polia-alta',
    nomePt: 'Cross Over Polia Alta (Peitoral Inferior)',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Inferior e Esternocostal',
    musculosSecundarios: ['Deltoide Anterior', 'Serrátil Anterior'],
    equipamento: 'Polia Alta / Cross Over',
    gifUrl: `${CDN}pectorals/cable-standing-up-straight-crossovers.gif`,
    explicacaoPratica:
      'Ajuste as polias acima da cabeça, dê um passo firme à frente e incline levemente o tronco. Puxe as alças em arco de cima para baixo até as mãos se encontrarem na frente da linha do umbigo, mantendo o peito alto e os ombros abaixados durante todo o trajeto.',
    biomecanicaTecnica:
      'Isolamento monoarticular com linha de tração diagonal descendente: realiza adução e adução horizontal do ombro em alinhamento direto com as fibras inferiores/abdominais do peitoral maior, exigindo estabilização isométrica de core e escápulas.',
    instrucoesExecucao: [
      'Polias no topo, base alternada firme e tronco levemente inclinado.',
      'Feche os braços em arco descendente até a frente do quadril com pico de 1s.',
      'Abra devagar acompanhando a linha dos cabos até o alongamento confortável.',
    ],
    dicasPostura: [
      'Mantenha o peito aberto e evite curvar a coluna torácica ao fechar as mãos.',
    ],
    errosComuns: [
      'Empurrar para baixo dobrando e estendendo os cotovelos como se fosse tríceps.',
    ],
  },
  {
    id: 'crossover-polia-baixa',
    nomePt: 'Cross Over Polia Baixa (Peitoral Superior)',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Superior (Porção Clavicular)',
    musculosSecundarios: ['Deltoide Anterior', 'Bíceps (Cabeça Curta)'],
    equipamento: 'Polia Baixa / Cross Over',
    gifUrl: `${CDN}pectorals/cable-low-fly.gif`,
    explicacaoPratica:
      'Coloque as polias no ponto mais baixo, segure com as palmas viradas para frente/cima e firme um pé à frente. Eleve os braços em arco diagonal até as mãos se encontrarem na altura do peitoral superior (abaixo do queixo), sentindo a parte de cima do peito contrair firme sem balançar as costas.',
    biomecanicaTecnica:
      'Ação monoarticular com vetor ascendente convergente: combina flexão de ombro e adução horizontal alinhadas ao sentido anatômico das fibras claviculares do peitoral maior, com deltoide anterior como sinergista direto.',
    instrucoesExecucao: [
      'Mantenha tronco estável e escápulas encaixadas antes de subir os braços.',
      'Eleve em arco suave até a altura da clavícula com contração de 1 segundo.',
      'Desça controlando em 2–3 segundos mantendo os cotovelos semiflexionados.',
    ],
    dicasPostura: [
      'Use carga moderada — o braço de alavanca longo torna o estímulo intenso.',
    ],
    errosComuns: [
      'Jogar o tronco para trás usando impulso lombar na subida.',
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
    explicacaoPratica:
      'Deite no banco reto com as escápulas firmes e os halteres acima do peito, palmas voltadas uma para a outra. Abra os braços devagar em arco amplo mantendo uma leve dobrinha fixa nos cotovelos até sentir o peito alongar sem desconforto no ombro, e feche o arco trazendo os braços de volta sobre o peitoral.',
    biomecanicaTecnica:
      'Movimento monoarticular no plano transversal com pico de torque na posição alongada: realiza adução horizontal glenoumeral (peitoral maior e deltoide anterior), gerando alta tensão mecânica excêntrica no comprimento máximo das fibras peitorais.',
    instrucoesExecucao: [
      'Escápulas retraídas e pés firmes no chão durante toda a série.',
      'Abra em 3 segundos mantendo leve flexão fixa dos cotovelos.',
      'Retorne fechando o arco sem bater os halteres no topo.',
    ],
    dicasPostura: [
      'Respeite sua mobilidade de ombro na descida; alongamento controlado vale mais que carga exagerada.',
    ],
    errosComuns: [
      'Dobrar demais os cotovelos com carga pesada ou despencar os braços abaixo da linha do banco.',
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
    explicacaoPratica:
      'Segure firme nas barras, incline o tronco levemente para frente (~20°) e mantenha os ombros longe das orelhas. Desça devagar até os ombros ficarem na linha dos cotovelos (ou ligeiramente abaixo, sem dor) e empurre o corpo para cima mantendo o tronco inclinado para concentrar o trabalho no peitoral.',
    biomecanicaTecnica:
      'Exercício multiarticular em cadeia cinética fechada: combina flexão/adução horizontal glenoumeral (ênfase nas fibras esternocostais e abdominais do peitoral maior + deltoide anterior) com extensão de cotovelo (tríceps braquial) e depressão escapular ativa.',
    instrucoesExecucao: [
      'Incline o tronco ~20° à frente e cruze levemente os tornozelos atrás.',
      'Desça em controle evitando que os ombros girem para frente.',
      'Suba firme mantendo o controle escapular sem travar os cotovelos.',
    ],
    dicasPostura: [
      'Quanto mais ereto o tronco, mais tríceps; leve inclinação frontal direciona a força ao peitoral.',
    ],
    errosComuns: [
      'Descer rápido demais com o ombro rodando internamente.',
    ],
  },

  // ===================== COSTAS (13) =====================
  {
    id: 'puxada-alta-frontal',
    nomePt: 'Puxada Alta Frontal na Polia',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso (Grande Dorsal)',
    musculosSecundarios: ['Redondo Maior', 'Romboides', 'Bíceps Braquial'],
    equipamento: 'Polia Alta / Puxador',
    gifUrl: `${CDN}lats/cable-pulldown.gif`,
    explicacaoPratica:
      'Trave bem as coxas no apoio, segure a barra pouco além da largura dos ombros e comece abaixando os ombros longe das orelhas antes mesmo de dobrar os braços. Puxe pensando em levar os cotovelos para baixo em direção às costelas até a barra chegar perto da clavícula, segure 1 segundo e suba devagar deixando as costas alongarem por completo.',
    biomecanicaTecnica:
      'Movimento multiarticular de puxada vertical no plano frontal: realiza adução do ombro (agonistas: latíssimo do dorso e redondo maior), depressão e rotação inferior da escápula (trapézio inferior e romboides) e flexão do cotovelo (sinergistas: bíceps braquial e braquial).',
    instrucoesExecucao: [
      'Mantenha peito aberto e inclinação suave (~15°) sem balançar a lombar.',
      'Inicie com depressão escapular e conduza os cotovelos para baixo.',
      'Retorne em 2–3 segundos até estender os braços alongando os dorsais.',
    ],
    dicasPostura: [
      'Imagine suas mãos apenas como ganchos — a força sai das costas e dos cotovelos.',
    ],
    errosComuns: [
      'Deitar o tronco inteiro para trás para puxar carga excessiva ou encurtar a subida.',
    ],
  },
  {
    id: 'puxada-triangulo-polia',
    nomePt: 'Puxada Fechada com Triângulo (Polia)',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso (Fibras Inferiores)',
    musculosSecundarios: ['Braquial', 'Bíceps Braquial', 'Trapézio Inferior'],
    equipamento: 'Polia Alta com Triângulo',
    gifUrl: `${CDN}lats/cable-lateral-pulldown-with-v-bar.gif`,
    explicacaoPratica:
      'Com o pegador triângulo (palmas voltadas uma para a outra), trave as pernas e mantenha o peito erguido. Puxe o triângulo em direção ao centro do peito mantendo os cotovelos colados à frente do corpo, esprema as costas por 1 segundo e volte devagar até sentir toda a lateral das costas alongar.',
    biomecanicaTecnica:
      'Puxada vertical em pegada neutra no plano sagital: executa extensão do ombro com maior braço de momento para o latíssimo do dorso (especialmente fibras torácicas/lombares), combinada à flexão de cotovelo com forte participação do músculo braquial.',
    instrucoesExecucao: [
      'Segure o triângulo em pegada neutra e abra o peito antes de puxar.',
      'Traga os cotovelos para baixo e para junto das costelas até o esterno.',
      'Alongue completamente os braços no topo sem perder o controle do tronco.',
    ],
    dicasPostura: [
      'Pegada neutra é extremamente confortável para ombros e punhos.',
    ],
    errosComuns: [
      'Puxar só com os braços deixando os ombros subirem em direção às orelhas.',
    ],
  },
  {
    id: 'puxada-supinada-polia',
    nomePt: 'Puxada Alta Supinada na Polia',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso e Bíceps',
    musculosSecundarios: ['Redondo Maior', 'Trapézio Inferior', 'Braquial'],
    equipamento: 'Polia Alta / Barra Reta',
    gifUrl: `${CDN}lats/cable-underhand-pulldown.gif`,
    explicacaoPratica:
      'Segure a barra com as palmas viradas para você na largura dos ombros. Abaixe os ombros, mantenha o peito alto e puxe os cotovelos para baixo passando bem perto do tronco até a barra chegar na parte superior do peito, controlando a volta até estender totalmente os braços.',
    biomecanicaTecnica:
      'Puxada vertical no plano sagital com antebraço supinado: executa extensão glenoumeral (latíssimo do dorso e deltoide posterior) e flexão de cotovelo em posição mecânica otimizada para o bíceps braquial, gerando grande amplitude de estiramento dorsal.',
    instrucoesExecucao: [
      'Pegada supinada na largura dos ombros com coxas bem travadas.',
      'Conduza os cotovelos para baixo e para trás mantendo o peito aberto.',
      'Estenda por completo no retorno em 2–3 segundos.',
    ],
    dicasPostura: [
      'Excelente variação para sentir a porção baixa da dorsal alongar e contrair.',
    ],
    errosComuns: [
      'Arredondar os ombros para frente no final da puxada.',
    ],
  },
  {
    id: 'puxada-articulada-maquina',
    nomePt: 'Puxada Alta Articulada (Máquina)',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso (Grande Dorsal)',
    musculosSecundarios: ['Redondo Maior', 'Romboides', 'Bíceps Braquial'],
    equipamento: 'Máquina Puxada Articulada',
    gifUrl: `${CDN}lats/lever-front-pulldown.gif`,
    explicacaoPratica:
      'Ajuste o assento para alcançar as alavancas com os braços estendidos e trave as coxas. Puxe as alças para baixo e ligeiramente para dentro acompanhando o arco da máquina, levando os cotovelos em direção à cintura, segure 1 segundo contraindo a dorsal e suba devagar.',
    biomecanicaTecnica:
      'Puxada vertical guiada em arco divergente-convergente: combina extensão e adução glenoumeral (latíssimo do dorso e redondo maior) com depressão escapular (trapézio inferior) e flexão de cotovelo, permitindo trabalho bilateral ou unilateral de altíssima estabilidade.',
    instrucoesExecucao: [
      'Apoie firmemente as coxas e mantenha o tronco estável durante o arco.',
      'Puxe pelos cotovelos até a altura do peitoral com pausa de 1s.',
      'Retorne controlando até o alongamento completo sem soltar a tensão.',
    ],
    dicasPostura: [
      'Pode ser executada unilateralmente para corrigir assimetrias de dorsal.',
    ],
    errosComuns: [
      'Levantar o quadril do banco na volta do peso.',
    ],
  },
  {
    id: 'pulldown-braco-estendido',
    nomePt: 'Pulldown na Polia Alta (Braço Estendido)',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso (Isolamento)',
    musculosSecundarios: ['Redondo Maior', 'Cabeça Longa do Tríceps', 'Core'],
    equipamento: 'Polia Alta com Corda ou Barra',
    gifUrl: `${CDN}lats/cable-straight-arm-pulldown-with-rope.gif`,
    explicacaoPratica:
      'Fique em pé de frente para a polia alta, incline levemente o tronco com a coluna reta e mantenha os braços quase estendidos (só uma micro dobra fixa no cotovelo). Desça a corda/barra em arco amplo até encostar na frente das coxas usando a força das axilas/dorsais, sem dobrar os cotovelos, e suba devagar até a altura da cabeça.',
    biomecanicaTecnica:
      'Exercício monoarticular de isolamento no plano sagital: promove extensão pura da articulação glenoumeral (agonista: latíssimo do dorso e redondo maior; estabilizador: cabeça longa do tríceps) sem flexão dinâmica de cotovelo, retirando o bíceps como fator limitante.',
    instrucoesExecucao: [
      'Incline o tronco ~25° com core travado e braços quase estendidos.',
      'Empurre o arco para baixo até a linha das coxas abrindo levemente a corda no final.',
      'Suba controladamente até sentir o grande dorsal alongar acima da linha dos ombros.',
    ],
    dicasPostura: [
      'Pense em fechar as axilas contra o tronco para isolar 100% o dorsal.',
    ],
    errosComuns: [
      'Dobrar e estender os cotovelos transformando o exercício em tríceps pulley.',
    ],
  },
  {
    id: 'barra-fixa-assistida',
    nomePt: 'Barra Fixa (Pull-Up / Graviton)',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso',
    musculosSecundarios: ['Trapézio Inferior', 'Romboides', 'Bíceps'],
    equipamento: 'Barra Fixa / Graviton',
    gifUrl: `${CDN}lats/assisted-pull-up.gif`,
    explicacaoPratica:
      'Segure a barra um pouco mais aberta que os ombros, partindo dos braços totalmente estendidos. Antes de subir, encaixe os ombros para baixo e puxe o peito em direção à barra conduzindo o corpo pelos cotovelos; desça devagar em 2–3 segundos sem despencar no final.',
    biomecanicaTecnica:
      'Puxada vertical multiarticular em cadeia cinética fechada: executa adução e extensão glenoumeral (latíssimo do dorso, redondo maior), depressão/retração escapular (trapézio inferior e romboides) e flexão de cotovelo (bíceps, braquial e braquiorradial), com forte estabilização de core.',
    instrucoesExecucao: [
      'Ative abdômen e glúteos para evitar balançar as pernas.',
      'Suba levando o peito em direção à barra sem projetar o pescoço.',
      'Desça em controle até o alongamento completo dos dorsais.',
    ],
    dicasPostura: [
      'No Graviton, reduza gradualmente o contrapeso conforme ganhar força.',
    ],
    errosComuns: [
      'Fazer meias repetições sem estender os braços na descida.',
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
    explicacaoPratica:
      'Dobre levemente os joelhos, empurre o quadril para trás inclinando o tronco em cerca de 45° e mantenha as costas totalmente retas (nunca curvadas). Puxe a barra em direção à linha do umbigo fechando as escápulas no topo e desça com controle mantendo o ângulo das costas parado.',
    biomecanicaTecnica:
      'Remada horizontal multiarticular em peso livre: combina extensão/abdução horizontal do ombro (latíssimo do dorso, deltoide posterior), retração escapular (trapézio médio e romboides) e flexão de cotovelo, sob alta demanda isométrica dos eretores da espinha, glúteos e isquiotibiais.',
    instrucoesExecucao: [
      'Faça bracing abdominal firme e olhe para o chão a ~1,5m à frente.',
      'Puxe a barra rente às coxas até tocar a região abdominal.',
      'Desça controlando em 2 segundos sem deixar os ombros despencarem.',
    ],
    dicasPostura: [
      'Mantenha o ângulo do tronco constante do início ao fim da série.',
    ],
    errosComuns: [
      'Arredondar a lombar ou dar trancos subindo o tronco para levantar a barra.',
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
    explicacaoPratica:
      'Sente-se com os joelhos levemente dobrados, coluna reta e peito aberto. Puxe o triângulo em direção à barriga mantendo os cotovelos passando bem perto do corpo e fechando as costas atrás; na volta, deixe os ombros avançarem suavemente para alongar as costas sem dobrar a lombar.',
    biomecanicaTecnica:
      'Padrão de puxada horizontal sob resistência constante do cabo: realiza extensão glenoumeral no plano sagital (latíssimo do dorso) associada à retração escapular (romboides e trapézio médio) e flexão de cotovelo (bíceps e braquial).',
    instrucoesExecucao: [
      'Mantenha o tronco firme sem balançar excessivamente para trás.',
      'Puxe até o abdômen espremendo as escápulas por 1 segundo.',
      'Retorne controlando o cabo até o alongamento controlado das costas.',
    ],
    dicasPostura: [
      'Mantenha os ombros baixos — longe das orelhas — durante toda a puxada.',
    ],
    errosComuns: [
      'Transformar a remada em um balanço de lombar para trás e para frente.',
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
    explicacaoPratica:
      'Apoie uma mão firme no banco com a coluna reta e paralela ao chão. Em vez de puxar o halter reto para cima em direção ao ombro, leve o halter em um arco suave na direção do bolso lateral da sua calça, mantendo o cotovelo próximo ao corpo e controlando a descida até alongar toda a lateral das costas.',
    biomecanicaTecnica:
      'Remada unilateral multiarticular no plano sagital: maximiza a extensão do ombro ao longo da linha de fibras do latíssimo do dorso, combinada à retração escapular unilateral e forte estabilização antirrotacional dos oblíquos e quadrado lombar.',
    instrucoesExecucao: [
      'Estabilize bem ombro de apoio e quadril antes de puxar.',
      'Conduza o cotovelo para trás em direção ao quadril em trajetória de arco.',
      'Alongue devagar em 2–3 segundos sem girar o tronco inteiro.',
    ],
    dicasPostura: [
      'Trazer o halter ao quadril (e não ao peito) foca diretamente no latíssimo do dorso.',
    ],
    errosComuns: [
      'Rotacionar excessivamente o tronco para compensar carga pesada demais.',
    ],
  },
  {
    id: 'remada-maquina-articulada',
    nomePt: 'Remada Articulada Sentada (Máquina)',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Trapézio Médio, Romboides e Dorsais',
    musculosSecundarios: ['Deltoide Posterior', 'Bíceps Braquial'],
    equipamento: 'Máquina de Remada Articulada',
    gifUrl: `${CDN}upper-back/lever-seated-row.gif`,
    explicacaoPratica:
      'Ajuste o banco e o apoio do peito para alcançar as alças com os braços estendidos mantendo o peito colado na almofada. Puxe trazendo os cotovelos para trás e juntando bem as escápulas por 1 segundo, sem descolar o peito do apoio, e volte devagar.',
    biomecanicaTecnica:
      'Remada horizontal guiada com suporte torácico (chest-supported): elimina a fadiga limitante da lombar para isolar a extensão/abdução horizontal do ombro e a retração escapular concêntrica (trapézio médio, romboides e latíssimo do dorso).',
    instrucoesExecucao: [
      'Mantenha o tórax apoiado durante 100% do movimento.',
      'Pegada neutra enfatiza dorsais; pegada pronada mais aberta enfatiza trapézio médio e posterior de ombro.',
      'Controle o retorno sem deixar as placas encostarem.',
    ],
    dicasPostura: [
      'Permite levar as séries muito perto da falha muscular com segurança total para a coluna.',
    ],
    errosComuns: [
      'Descolar o peito do encosto para dar impulso com o tronco.',
    ],
  },
  {
    id: 'remada-alta-articulada',
    nomePt: 'Remada Alta Articulada (Máquina High Row)',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso e Trapézio Inferior',
    musculosSecundarios: ['Romboides', 'Redondo Maior', 'Bíceps'],
    equipamento: 'Máquina High Row Articulada',
    gifUrl: `${CDN}upper-back/lever-high-row.gif`,
    explicacaoPratica:
      'Apoie o peito no encosto e segure as alavancas altas com os braços estendidos na diagonal. Puxe os cotovelos para baixo e para trás junto às costelas, abrindo o peito e contraindo firme o meio e a lateral das costas antes de retornar devagar até esticar completamente.',
    biomecanicaTecnica:
      'Puxada diagonal híbrida (45° entre vertical e horizontal): alinha o vetor de resistência simultaneamente às fibras superiores/médias do latíssimo do dorso, redondo maior e trapézio médio/inferior por meio de extensão glenoumeral e retração-depressão escapular.',
    instrucoesExecucao: [
      'Trave as pernas e mantenha o tronco firme no apoio frontal.',
      'Puxe acompanhando a diagonal natural dos braços da máquina.',
      'Alongue totalmente no topo sem perder o encaixe dos ombros.',
    ],
    dicasPostura: [
      'Excelente máquina para espessura e largura dorsal em um único movimento.',
    ],
    errosComuns: [
      'Puxar encolhendo os ombros para cima em vez de conduzir os cotovelos para baixo.',
    ],
  },
  {
    id: 'remada-cavalinho-maquina',
    nomePt: 'Remada Cavalinho (T-Bar Máquina)',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Trapézio Médio, Romboides e Dorsais',
    musculosSecundarios: ['Deltoide Posterior', 'Eretores da Espinha', 'Braquial'],
    equipamento: 'Máquina Cavalinho / T-Bar',
    gifUrl: `${CDN}upper-back/lever-t-bar-row.gif`,
    explicacaoPratica:
      'Apoie firmemente os pés na plataforma (ou o peito no encosto se for cavalinho apoiado), mantenha a coluna neutra e segure a pegada escolhida. Puxe a carga em direção ao peito/abdômen espremendo bem o meio das costas no topo e desça em 2–3 segundos sem arredondar os ombros ou a lombar.',
    biomecanicaTecnica:
      'Remada horizontal multiarticular de alta sobrecarga mecânica: realiza extensão e abdução horizontal glenoumeral combinadas à forte retração escapular (trapézio médio/inferior e romboides) e flexão de cotovelo.',
    instrucoesExecucao: [
      'Pegada fechada/neutra foca dorsais; pegada aberta/pronada foca porção superior das costas.',
      'Segure 1 segundo no ponto de contração máxima.',
      'Desça controlando toda a fase excêntrica.',
    ],
    dicasPostura: [
      'Mantenha o peito erguido e coluna alinhada durante toda a série.',
    ],
    errosComuns: [
      'Usar carga exagerada e fazer balanços curtos sem retrair as escápulas.',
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
    explicacaoPratica:
      'Regule a almofada logo abaixo do osso do quadril para conseguir dobrar o tronco livremente. Desça devagar mantendo as costas alinhadas e suba apertando glúteos e lombar até o corpo formar uma linha reta — não precisa jogar as costas lá para trás.',
    biomecanicaTecnica:
      'Extensão da coluna lombar e extensão de quadril no plano sagital: trabalha concentricamente os eretores da espinha (iliocostal, longuíssimo e espinal) em sinergia direta com glúteo máximo e isquiotibiais.',
    instrucoesExecucao: [
      'Apoie os calcanhares firmes no suporte traseiro e cruze os braços no peito.',
      'Desça controladamente mantendo o pescoço alinhado à coluna.',
      'Suba até o alinhamento reto do tronco com contração de glúteos.',
    ],
    dicasPostura: [
      'Parar na linha neutra do corpo protege os discos intervertebrais.',
    ],
    errosComuns: [
      'Subir dando chicotada ou hiperestender exageradamente a lombar.',
    ],
  },

  // ===================== OMBROS (10) =====================
  {
    id: 'elevacao-lateral-halteres',
    nomePt: 'Elevação Lateral com Halteres',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Lateral (Medial)',
    musculosSecundarios: ['Supraespinhal', 'Trapézio Superior'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}delts/dumbbell-lateral-raise.gif`,
    explicacaoPratica:
      'Fique em pé com o tronco firme, ombros relaxados para baixo e segure os halteres ao lado do corpo. Eleve os braços levemente à frente da linha lateral (em forma de "V" bem aberto, não totalmente para o lado reto) pensando em empurrar os pesos para longe até a altura dos ombros, e desça devagar sem balançar o corpo.',
    biomecanicaTecnica:
      'Exercício monoarticular de abdução glenoumeral no plano escapular (~30° anterior ao plano frontal): recruta prioritariamente a porção acromial (lateral) do deltoide com assistência inicial do supraespinhal, reduzindo risco de impacto subacromial.',
    instrucoesExecucao: [
      'Mantenha leve flexão nos cotovelos e ombros abaixados.',
      'Suba até a linha dos ombros conduzindo o movimento pelos cotovelos.',
      'Desça em 2–3 segundos mantendo tensão contínua no deltoide.',
    ],
    dicasPostura: [
      'Evite virar o dedão para baixo ("derramar água") — mantenha a mão neutra para poupar o ombro.',
    ],
    errosComuns: [
      'Balançar o tronco para jogar os halteres ou encolher o trapézio subindo acima da linha dos ombros.',
    ],
  },
  {
    id: 'elevacao-lateral-cabo',
    nomePt: 'Elevação Lateral na Polia Baixa',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Lateral',
    musculosSecundarios: ['Supraespinhal', 'Deltoide Anterior'],
    equipamento: 'Polia Baixa Unilateral',
    gifUrl: `${CDN}delts/cable-lateral-raise.gif`,
    explicacaoPratica:
      'Ajuste a polia na altura do punho (ou baixa), fique de lado para a máquina e segure a estrutura com a mão livre. Eleve o braço para fora e levemente à frente até a altura do ombro, sentindo a tensão puxar o ombro desde o primeiro centímetro do movimento, e volte devagar.',
    biomecanicaTecnica:
      'Abdução glenoumeral unilateral no plano escapular com linha de tração horizontalizada: elimina o ponto morto gravitacional inicial dos halteres, impondo alto torque já na posição alongada do deltoide medial.',
    instrucoesExecucao: [
      'Posicione a polia na altura da mão/quadril para alinhar o vetor de força.',
      'Mantenha o tronco parado e conduza o braço até a linha do ombro.',
      'Controle a descida sem deixar o cabo bater nas placas.',
    ],
    dicasPostura: [
      'Uma das melhores variações científicas para hipertrofia da porção lateral do ombro.',
    ],
    errosComuns: [
      'Inclinar o tronco para compensar carga pesada.',
    ],
  },
  {
    id: 'elevacao-lateral-maquina',
    nomePt: 'Elevação Lateral na Máquina',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Lateral (Medial)',
    musculosSecundarios: ['Supraespinhal', 'Trapézio'],
    equipamento: 'Máquina Elevação Lateral',
    gifUrl: `${CDN}delts/lever-lateral-raise.gif`,
    explicacaoPratica:
      'Regule o banco para que o eixo de giro da máquina fique exatamente alinhado aos seus ombros. Apoie os antebraços/cotovelos nas almofadas mantendo os ombros relaxados e abaixados, empurre as almofadas para cima pelos cotovelos até a altura dos ombros, segure 1 segundo e desça devagar.',
    biomecanicaTecnica:
      'Abdução glenoumeral bilateral guiada em arco fixo: isola o deltoide medial com perfil de resistência uniforme por came, minimizando compensações de tronco e permitindo progressão de carga com alta precisão.',
    instrucoesExecucao: [
      'Alinhe a articulação do ombro ao eixo da máquina.',
      'Eleve até 90° de abdução sem encolher o pescoço.',
      'Desça em 2–3 segundos mantendo tensão constante.',
    ],
    dicasPostura: [
      'Pense em empurrar as almofadas para fora com os cotovelos, não puxar com as mãos.',
    ],
    errosComuns: [
      'Usar tranco corporal para tirar o peso da inércia.',
    ],
  },
  {
    id: 'desenvolvimento-halteres',
    nomePt: 'Desenvolvimento Sentado com Halteres',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Anterior e Medial',
    musculosSecundarios: ['Tríceps Braquial', 'Trapézio Superior', 'Serrátil Anterior'],
    equipamento: 'Halteres e Banco 80°',
    gifUrl: `${CDN}delts/dumbbell-seated-shoulder-press.gif`,
    explicacaoPratica:
      'Apoie bem a lombar e as costas no banco (quase reto, ~80°) e segure os halteres na altura das orelhas com os cotovelos apontando levemente para frente (não totalmente abertos para os lados). Empurre acima da cabeça em controle sem arquear a lombar e desça devagar até a linha das orelhas.',
    biomecanicaTecnica:
      'Empurrada vertical multiarticular no plano escapular: combina abdução e flexão glenoumeral (deltoide anterior e medial), rotação superior escapular (trapézio superior/inferior e serrátil anterior) e extensão de cotovelo (tríceps braquial).',
    instrucoesExecucao: [
      'Pés firmes no chão, abdômen contraído e lombar estabilizada.',
      'Empurre os halteres para cima em arco suave sem bater no topo.',
      'Desça em 3 segundos mantendo antebraços verticais.',
    ],
    dicasPostura: [
      'Cotovelos ~30° à frente protegem a articulação do ombro durante cargas pesadas.',
    ],
    errosComuns: [
      'Arquear excessivamente a lombar ou encurtar a descida pela metade.',
    ],
  },
  {
    id: 'desenvolvimento-maquina',
    nomePt: 'Desenvolvimento Articulado (Máquina)',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Anterior e Medial',
    musculosSecundarios: ['Tríceps Braquial', 'Serrátil Anterior'],
    equipamento: 'Máquina Desenvolvimento',
    gifUrl: `${CDN}delts/lever-shoulder-press.gif`,
    explicacaoPratica:
      'Regule o banco para que as manoplas comecem na linha do queixo/ombros. Encoste totalmente costas e cabeça no apoio, mantenha os cotovelos logo abaixo dos punhos e empurre para cima até quase estender totalmente os braços, descendo com controle sem deixar os pesos baterem.',
    biomecanicaTecnica:
      'Empurrada vertical multiarticular guiada em cadeia cinética aberta: executa flexão/abdução do ombro (deltoide anterior e porção acromial) e extensão do cotovelo (tríceps braquial) com trajetória fixa, reduzindo demanda estabilizadora e favorecendo sobrecarga segura.',
    instrucoesExecucao: [
      'Pegada neutra (quando disponível) oferece ainda mais conforto articular.',
      'Empurre firme mantendo o abdômen travado e costas no banco.',
      'Controle a descida até a altura do queixo/orelhas.',
    ],
    dicasPostura: [
      'Não tire a lombar do encosto nas repetições finais.',
    ],
    errosComuns: [
      'Travar violentamente os cotovelos no topo ou deixar as placas baterem.',
    ],
  },
  {
    id: 'desenvolvimento-smith',
    nomePt: 'Desenvolvimento Sentado no Smith',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Anterior e Medial',
    musculosSecundarios: ['Tríceps Braquial', 'Peitoral Superior'],
    equipamento: 'Máquina Smith e Banco 80°',
    gifUrl: `${CDN}delts/smith-seated-shoulder-press.gif`,
    explicacaoPratica:
      'Posicione o banco de forma que a barra desça exatamente à frente do queixo/clavícula sem bater no nariz. Segure pouco além dos ombros com os cotovelos levemente à frente, desça com controle até a altura do queixo e empurre reto para cima mantendo a lombar firme no encosto.',
    biomecanicaTecnica:
      'Padrão vertical guiado em plano único fixo: promove flexão e abdução glenoumeral (deltoide anterior, medial e fibras claviculares do peitoral) acoplada à extensão de cotovelo (tríceps braquial), garantindo máxima estabilidade mecânica.',
    instrucoesExecucao: [
      'Alinhe o banco para que a barra passe próxima à frente do rosto.',
      'Desça em 2–3 segundos até a linha do queixo/clavícula.',
      'Empurre de maneira contínua sem hiperestender a lombar.',
    ],
    dicasPostura: [
      'Execute sempre pela frente — evite descer a barra atrás da nuca para proteger o manguito rotador.',
    ],
    errosComuns: [
      'Colocar o banco muito à frente ou muito atrás da linha vertical da barra.',
    ],
  },
  {
    id: 'crucifixo-inverso-maquina',
    nomePt: 'Crucifixo Inverso na Máquina (Peck Deck)',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Posterior',
    musculosSecundarios: ['Romboides', 'Trapézio Médio', 'Infraespinhal'],
    equipamento: 'Máquina Peck Deck Inverso',
    gifUrl: `${CDN}delts/lever-seated-reverse-fly.gif`,
    explicacaoPratica:
      'Sente-se de frente para o encosto apoiando bem o peito, regule a altura para as mãos ficarem na linha dos ombros e mantenha os ombros baixos. Abra os braços para trás pensando em empurrar as mãos para longe nas laterais — sem esmagar exageradamente as costas — para concentrar o trabalho na parte de trás do ombro.',
    biomecanicaTecnica:
      'Movimento monoarticular no plano transversal: executa abdução horizontal glenoumeral com agonismo principal do deltoide posterior (porção espinal) e sinergismo de infraespinhal, redondo menor, romboides e trapézio médio.',
    instrucoesExecucao: [
      'Mantenha o peito firme no encosto e braços quase estendidos.',
      'Abra até alinhar os braços à linha do tronco (evite jogar muito para trás).',
      'Retorne devagar mantendo a tensão no posterior de ombro.',
    ],
    dicasPostura: [
      'Ombros abaixados o tempo todo impedem o trapézio superior de dominar a série.',
    ],
    errosComuns: [
      'Elevar os ombros ou dobrar os cotovelos puxando como se fosse uma remada.',
    ],
  },
  {
    id: 'face-pull-polia',
    nomePt: 'Face Pull na Polia com Corda',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Posterior e Manguito Rotador',
    musculosSecundarios: ['Trapézio Médio/Inferior', 'Romboides'],
    equipamento: 'Polia Média/Alta com Corda',
    gifUrl: `${CDN}delts/cable-standing-rear-delt-row-with-rope.gif`,
    explicacaoPratica:
      'Posicione a polia na altura do rosto, segure a corda com os polegares apontando para trás e dê dois passos atrás em base firme. Puxe a corda em direção à testa abrindo as mãos para fora no final (como se mostrasse um "duplo bíceps"), segure 1 segundo e volte devagar.',
    biomecanicaTecnica:
      'Exercício multiarticular de saúde escapuloumeral: combina abdução horizontal e rotação externa glenoumeral (deltoide posterior, infraespinhal e redondo menor) com retração escapular (trapézio médio e romboides).',
    instrucoesExecucao: [
      'Puxe levando os cotovelos altos e abertos na linha dos ombros.',
      'Ao final da puxada, gire levemente os punhos para trás (rotação externa).',
      'Retorne controladamente sem deixar o peso puxar o tronco à frente.',
    ],
    dicasPostura: [
      'Um dos melhores exercícios para postura, equilíbrio articular e prevenção de lesões de ombro.',
    ],
    errosComuns: [
      'Colocar carga pesada demais e puxar com a lombar sem rotacionar os ombros.',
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
    explicacaoPratica:
      'Segure os halteres na frente das coxas com o abdômen travado. Eleve os braços à frente do corpo até a altura dos ombros (sem balançar o quadril) e desça devagar em 2–3 segundos mantendo os ombros encaixados.',
    biomecanicaTecnica:
      'Movimento monoarticular de flexão glenoumeral no plano sagital: recruta principalmente a porção clavicular (anterior) do deltoide, com sinergia das fibras claviculares do peitoral maior e estabilização escapular pelo serrátil anterior.',
    instrucoesExecucao: [
      'Mantenha leve flexão nos cotovelos e postura ereta.',
      'Suba controladamente até 90° de flexão do ombro.',
      'Desça freando o peso sem soltar no final.',
    ],
    dicasPostura: [
      'A pegada neutra (polegar para cima) aumenta o conforto da articulação do ombro.',
    ],
    errosComuns: [
      'Usar impulso de lombar e quadril para jogar os halteres acima da cabeça.',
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
    explicacaoPratica:
      'Em pé com os braços estendidos segurando os halteres ao lado do corpo, suba os ombros reto para cima em direção às orelhas, segure 1 segundo apertando bem o trapézio e desça completamente até alongar. Não gire os ombros em círculos — o movimento é reto para cima e para baixo.',
    biomecanicaTecnica:
      'Ação monoarticular da cintura escapular: realiza elevação pura da escápula no plano frontal (agonistas: fibras superiores do trapézio e levantador da escápula) com isometria de preensão dos flexores do antebraço.',
    instrucoesExecucao: [
      'Mantenha braços estendidos e cabeça alinhada (não projete o queixo à frente).',
      'Eleve verticalmente, pause 1s no topo e desça em amplitude total.',
    ],
    dicasPostura: [
      'A pausa no topo faz toda a diferença no recrutamento do trapézio.',
    ],
    errosComuns: [
      'Dobrar os cotovelos tentando puxar o peso com os bíceps ou girar os ombros.',
    ],
  },

  // ===================== BÍCEPS (8) =====================
  {
    id: 'rosca-direta-barra-w',
    nomePt: 'Rosca Direta com Barra W',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial',
    musculosSecundarios: ['Braquial', 'Braquiorradial'],
    equipamento: 'Barra W (EZ)',
    gifUrl: `${CDN}biceps/ez-barbell-curl.gif`,
    explicacaoPratica:
      'Segure a barra W no encaixe natural das mãos, cole os cotovelos ao lado do tronco e trave o abdômen. Suba a barra dobrando apenas os cotovelos até contrair firme o bíceps — sem jogar a lombar para trás nem levantar os cotovelos demais — e desça devagar em 3 segundos até quase esticar totalmente os braços.',
    biomecanicaTecnica:
      'Movimento monoarticular de flexão de cotovelo no plano sagital com antebraço em semissupinação: recruta bíceps braquial (cabeças longa e curta), braquial e braquiorradial, reduzindo o estresse em valgo sobre punhos e cotovelos frente à barra reta.',
    instrucoesExecucao: [
      'Cotovelos estáveis ao lado do corpo do começo ao fim.',
      'Suba com controle contraindo 1s no topo sem projetar os ombros.',
      'Desça em 3 segundos aproveitando a fase excêntrica completa.',
    ],
    dicasPostura: [
      'Mantenha glúteos e abdômen contraídos para eliminar balanço do tronco.',
    ],
    errosComuns: [
      'Usar impulso lombar ("roubar") para levantar mais peso do que o bíceps controla.',
    ],
  },
  {
    id: 'rosca-alternada-halteres',
    nomePt: 'Rosca Alternada com Halteres',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial (Supinação)',
    musculosSecundarios: ['Braquial', 'Braquiorradial'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}biceps/dumbbell-alternate-biceps-curl.gif`,
    explicacaoPratica:
      'Comece com os halteres ao lado das coxas (palmas voltadas para o corpo) e, à medida que dobrar o cotovelo, gire o punho virando a palma da mão totalmente para cima (como se olhasse o relógio). Aperte o bíceps no topo por 1 segundo e desça devagar antes de subir o outro braço.',
    biomecanicaTecnica:
      'Flexão unilateral do cotovelo acoplada à supinação radioulnar ativa: explora as duas funções anatômicas primárias do bíceps braquial simultaneamente, maximizando o encurtamento muscular no pico da fase concêntrica.',
    instrucoesExecucao: [
      'Inicie a supinação logo no primeiro terço da subida.',
      'Mantenha o tronco reto sem inclinar para o lado oposto.',
      'Controle totalmente a descida antes de iniciar o outro lado.',
    ],
    dicasPostura: [
      'Pense em apontar o dedo mindinho ligeiramente para cima no topo para ativação máxima.',
    ],
    errosComuns: [
      'Balançar o braço ou soltar o halter rápido na volta.',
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
    explicacaoPratica:
      'Segure os halteres com os polegares apontando para cima (como se segurasse dois martelos) durante todo o exercício. Dobre os cotovelos levando os halteres em direção aos ombros sem abrir os cotovelos para fora e desça em 2–3 segundos controlados.',
    biomecanicaTecnica:
      'Flexão de cotovelo no plano sagital em posição radioulnar neutra: otimiza a alavanca mecânica do músculo braquiorradial e do braquial (profundo ao bíceps), além de estimular a cabeça longa do bíceps braquial.',
    instrucoesExecucao: [
      'Mantenha os punhos firmes e alinhados ao antebraço.',
      'Suba até a contração completa sem balançar os ombros.',
      'Desça devagar até quase estender o cotovelo.',
    ],
    dicasPostura: [
      'Essencial para construir espessura lateral do braço e força de antebraço.',
    ],
    errosComuns: [
      'Abrir os cotovelos para fora ou balançar o tronco.',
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
    explicacaoPratica:
      'Encoste bem as costas e a cabeça no banco a 45° e deixe os braços caírem retos atrás da linha do tronco. Dobre os cotovelos sem puxá-los para frente — mantendo-os sempre apontados para o chão — para sentir um alongamento forte e diferente na cabeça longa do bíceps.',
    biomecanicaTecnica:
      'Flexão de cotovelo com o ombro mantido em extensão (~30°–45°): aproveita o caráter biarticular da cabeça longa do bíceps braquial para colocá-la em estiramento máximo (hipertrofia mediada por alongamento), exigindo alta produção de tensão.',
    instrucoesExecucao: [
      'Mantenha costas e ombros totalmente apoiados no banco.',
      'Flexione com palmas supinadas sem projetar os cotovelos à frente.',
      'Estenda totalmente os braços embaixo controlando em 3 segundos.',
    ],
    dicasPostura: [
      'Use carga moderada — a posição alongada multiplica a intensidade do estímulo.',
    ],
    errosComuns: [
      'Trazer os cotovelos para frente na subida, anulando o alongamento do ombro.',
    ],
  },
  {
    id: 'rosca-scott-maquina',
    nomePt: 'Rosca Scott na Máquina',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial (Cabeça Curta e Braquial)',
    musculosSecundarios: ['Braquiorradial'],
    equipamento: 'Máquina Scott',
    gifUrl: `${CDN}biceps/lever-preacher-curl.gif`,
    explicacaoPratica:
      'Regule o banco para encaixar as axilas confortavelmente no topo do apoio e mantenha toda a parte de trás do braço colada na almofada. Suba dobrando os cotovelos até contrair firme o bíceps, sem levantar o quadril do assento, e desça devagar parando um pouquinho antes de travar totalmente o braço embaixo.',
    biomecanicaTecnica:
      'Flexão de cotovelo guiada com o ombro estabilizado em flexão (~45°): elimina qualquer impulso de tronco, concentrando o torque de resistência no início e meio da amplitude sobre a cabeça curta do bíceps braquial e o músculo braquial.',
    instrucoesExecucao: [
      'Apoie braços por completo na almofada com punhos neutros.',
      'Flexione com intenção e segure 1 segundo no pico.',
      'Desça em 3 segundos sem hiperestender o cotovelo no fim.',
    ],
    dicasPostura: [
      'Evite dobrar os punhos para trás; mantenha-os firmes alinhados ao antebraço.',
    ],
    errosComuns: [
      'Soltar a carga bruscamente no final da descida, sobrecarregando o tendão distal do bíceps.',
    ],
  },
  {
    id: 'rosca-direta-polia',
    nomePt: 'Rosca Direta na Polia Baixa',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial',
    musculosSecundarios: ['Braquial', 'Braquiorradial'],
    equipamento: 'Polia Baixa com Barra',
    gifUrl: `${CDN}biceps/cable-curl.gif`,
    explicacaoPratica:
      'Fique a um passo da polia baixa, segure a barra reta ou W com as palmas para cima e trave os cotovelos ao lado das costelas. Suba a barra em controle sem perder a tensão no topo (o cabo continua puxando mesmo lá em cima!) e desça devagar segurando o peso até estender os braços.',
    biomecanicaTecnica:
      'Flexão de cotovelo sob vetor contínuo do cabo: ao contrário dos halteres (que perdem tensão no topo), a polia mantém braço de momento relevante durante todo o arco, maximizando o tempo sob tensão do bíceps braquial.',
    instrucoesExecucao: [
      'Tronco firme e cotovelos fixos ao lado das costelas.',
      'Suba com controle e aperte o bíceps por 1 segundo no topo.',
      'Desça em 3 segundos sem deixar as placas baterem.',
    ],
    dicasPostura: [
      'Ótimo exercício finalizador para alto bombeamento e controle técnico.',
    ],
    errosComuns: [
      'Jogar o tronco para trás nas últimas repetições.',
    ],
  },
  {
    id: 'rosca-martelo-corda-polia',
    nomePt: 'Rosca Martelo com Corda na Polia',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Braquiorradial e Braquial',
    musculosSecundarios: ['Bíceps Braquial'],
    equipamento: 'Polia Baixa com Corda',
    gifUrl: `${CDN}biceps/cable-hammer-curl-with-rope.gif`,
    explicacaoPratica:
      'Encaixe a corda na polia baixa, segure com os polegares apontando para cima e firme os cotovelos junto ao corpo. Puxe a corda para cima mantendo as mãos paralelas e abrindo levemente no topo para contrair forte braquial e antebraços, voltando devagar.',
    biomecanicaTecnica:
      'Flexão de cotovelo em pegada neutra sob resistência contínua de cabo: combina recrutamento prioritário de braquial e braquiorradial com tensão mecânica sustentada em toda a amplitude.',
    instrucoesExecucao: [
      'Cotovelos fixos ao lado do tronco durante toda a repetição.',
      'Suba até contração máxima com polegares apontados para os ombros.',
      'Retorne controladamente até extensão quase completa.',
    ],
    dicasPostura: [
      'Mantenha os punhos retos sem dobrá-los para dentro.',
    ],
    errosComuns: [
      'Afastar demais os cotovelos do tronco na subida.',
    ],
  },
  {
    id: 'rosca-biceps-maquina',
    nomePt: 'Rosca Bíceps na Máquina',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial',
    musculosSecundarios: ['Braquial', 'Braquiorradial'],
    equipamento: 'Máquina Bíceps',
    gifUrl: `${CDN}biceps/lever-bicep-curl.gif`,
    explicacaoPratica:
      'Ajuste o banco para alinhar seus cotovelos exatamente ao eixo de giro da máquina. Apoie os braços no suporte, suba as manoplas com força controlada sem encolher os ombros, segure 1 segundo no ponto mais alto e desça devagar mantendo o bíceps ativo o tempo todo.',
    biomecanicaTecnica:
      'Flexão de cotovelo guiada por alavanca e came: proporciona curva de torque adaptada à curva de força do bíceps braquial e braquial, com isolamento completo e zero compensação lombar.',
    instrucoesExecucao: [
      'Alinhe o eixo do cotovelo com o pivô da máquina.',
      'Execute a concêntrica firme e a excêntrica em 3 segundos.',
    ],
    dicasPostura: [
      'Ideal para drop-sets ou séries até a falha técnica com total segurança.',
    ],
    errosComuns: [
      'Tirar os cotovelos do apoio para impulsionar a carga.',
    ],
  },

  // ===================== TRÍCEPS (7) =====================
  {
    id: 'triceps-corda-polia',
    nomePt: 'Tríceps Pulley com Corda',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial (Cabeça Lateral e Medial)',
    musculosSecundarios: ['Ancôneo'],
    equipamento: 'Polia Alta com Corda',
    gifUrl: `${CDN}triceps/cable-pushdown-with-rope-attachment.gif`,
    explicacaoPratica:
      'Incline levemente o tronco à frente e cole os cotovelos ao lado das costelas — eles funcionam como dobradiças fixas e não podem andar para frente ou para trás. Empurre a corda para baixo até esticar totalmente os braços, abrindo suavemente as pontas da corda ao lado das coxas por 1 segundo, e suba devagar até passar um pouco de 90°.',
    biomecanicaTecnica:
      'Movimento monoarticular de extensão de cotovelo no plano sagital com ombro em posição neutra: prioriza as cabeças lateral e medial do tríceps braquial (e ancôneo), com estabilização isométrica dos extensores de ombro para manter o úmero fixo.',
    instrucoesExecucao: [
      'Trave os cotovelos junto ao tronco com ombros abaixados.',
      'Estenda totalmente os cotovelos abrindo a corda no final com pausa de 1s.',
      'Retorne controlando até ~100° de flexão sem deixar o ombro subir.',
    ],
    dicasPostura: [
      'Mantenha o peito aberto para não jogar o peso do corpo sobre a corda.',
    ],
    errosComuns: [
      'Abrir os cotovelos para fora ou balançar o ombro para empurrar carga excessiva.',
    ],
  },
  {
    id: 'triceps-pulley-barra',
    nomePt: 'Tríceps Pulley Barra Reta / V',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial (Cabeça Lateral e Medial)',
    musculosSecundarios: ['Ancôneo'],
    equipamento: 'Polia Alta com Barra Reta ou V',
    gifUrl: `${CDN}triceps/cable-pushdown.gif`,
    explicacaoPratica:
      'Segure a barra na largura dos ombros com punhos retos e firme os cotovelos ao lado do corpo. Empurre a barra para baixo até estender completamente os braços travando firme o tríceps no final, e suba devagar até a barra chegar perto da linha do peito sem tirar os cotovelos do lugar.',
    biomecanicaTecnica:
      'Extensão bilateral de cotovelo em cadeia aberta com pegada rígida: oferece alta estabilidade para sobrecarga progressiva das cabeças lateral e medial do tríceps braquial, exigindo controle isométrico de punho e cintura escapular.',
    instrucoesExecucao: [
      'Incline suavemente o tronco (~10°–15°) para liberar o trajeto da barra.',
      'Estenda completamente os cotovelos sem projetar os ombros para frente.',
      'Controle o retorno em 2–3 segundos.',
    ],
    dicasPostura: [
      'A barra V costuma ser mais confortável para quem sente os punhos na barra reta.',
    ],
    errosComuns: [
      'Curvar os ombros sobre a barra usando peso do tronco para abaixá-la.',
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
    explicacaoPratica:
      'Fique de costas para a polia, coloque um pé à frente para ter base firme e leve os braços acima e ligeiramente à frente da cabeça. Deixe a corda dobrar os seus cotovelos atrás da cabeça até sentir o tríceps alongar bem, e estique os braços para frente/cima sem abrir demais os cotovelos.',
    biomecanicaTecnica:
      'Extensão de cotovelo com o ombro elevado em flexão (~135°–160°): posiciona a cabeça longa do tríceps braquial (músculo biarticular) em estiramento máximo, estratégia comprovada pela literatura para hipertrofia superior do tríceps.',
    instrucoesExecucao: [
      'Ative o abdômen para impedir que a lombar arqueie.',
      'Flexione ao máximo atrás da cabeça mantendo cotovelos apontados à frente.',
      'Estenda completamente os braços em controle.',
    ],
    dicasPostura: [
      'Fazer na polia média reduz a pressão inicial ao entrar na posição.',
    ],
    errosComuns: [
      'Deixar os cotovelos abrirem totalmente para as laterais ou arquear a lombar.',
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
    explicacaoPratica:
      'Deite no banco reto segurando a barra W e incline os braços levemente para trás (~15° em relação à vertical — isso mantém tensão mesmo no topo). Dobre os cotovelos descendo a barra devagar em direção ao topo/atrás da cabeça e estenda os cotovelos com firmeza sem deixar os braços abrirem para fora.',
    biomecanicaTecnica:
      'Extensão de cotovelo no plano sagital com flexão sustentada de ombro (~105°): mantém braço de resistência positivo no topo do arco e alongamento elevado da cabeça longa e medial do tríceps braquial.',
    instrucoesExecucao: [
      'Mantenha os braços ligeiramente inclinados para trás durante toda a série.',
      'Desça em 3 segundos atrás da linha da testa para aliviar estresse no cotovelo.',
      'Estenda firme retornando ao ângulo inclinado inicial.',
    ],
    dicasPostura: [
      'Descer atrás da testa alonga mais o tríceps e costuma ser mais confortável que descer no nariz.',
    ],
    errosComuns: [
      'Abrir os cotovelos demais ou transformar o exercício em um pullover movimentando o ombro.',
    ],
  },
  {
    id: 'triceps-unilateral-cabo',
    nomePt: 'Tríceps Unilateral na Polia',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial',
    musculosSecundarios: ['Ancôneo', 'Estabilizadores do Ombro'],
    equipamento: 'Polia Alta Unilateral',
    gifUrl: `${CDN}triceps/cable-one-arm-tricep-pushdown.gif`,
    explicacaoPratica:
      'Segure o cabo (ou pegador unilateral) com o braço alinhado ao lado do corpo e o cotovelo travado. Empurre para baixo e ligeiramente para o lado até estender completamente o cotovelo, aperte o tríceps por 1 segundo e suba devagar sentindo cada repetição.',
    biomecanicaTecnica:
      'Extensão unilateral de cotovelo sob tensão constante: permite alinhar individualmente o plano do braço ao ângulo natural de carregamento do cotovelo, ideal para corrigir assimetrias de força e desenvolvimento entre os braços.',
    instrucoesExecucao: [
      'Ombro abaixado e cotovelo estável junto às costelas.',
      'Estenda até a contração total sem girar o tronco.',
      'Suba controladamente sem perder a tensão no cabo.',
    ],
    dicasPostura: [
      'Comece sempre pelo braço menos dominante para equilibrar o volume.',
    ],
    errosComuns: [
      'Rodar o ombro para frente para forçar a extensão.',
    ],
  },
  {
    id: 'triceps-maquina-extensao',
    nomePt: 'Tríceps Extensão na Máquina',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial',
    musculosSecundarios: ['Ancôneo'],
    equipamento: 'Máquina de Tríceps',
    gifUrl: `${CDN}triceps/lever-triceps-extension.gif`,
    explicacaoPratica:
      'Ajuste o banco para que seus cotovelos fiquem alinhados ao eixo de rotação da máquina e bem apoiados na almofada. Empurre as manoplas até esticar quase completamente os braços, segure 1 segundo apertando o tríceps e volte devagar deixando o cotovelo dobrar bem sem soltar o peso.',
    biomecanicaTecnica:
      'Extensão de cotovelo monoarticular guiada com suporte umeral fixo: isola todas as três cabeças do tríceps braquial com curva de resistência contínua e zero oscilação de ombro.',
    instrucoesExecucao: [
      'Apoie os cotovelos no centro da almofada alinhados ao pivô.',
      'Empurre até extensão firme e retorne em 3 segundos.',
    ],
    dicasPostura: [
      'Mantenha os ombros relaxados para não tensionar o trapézio.',
    ],
    errosComuns: [
      'Descolar os cotovelos do apoio para compensar carga pesada.',
    ],
  },
  {
    id: 'triceps-mergulho-maquina',
    nomePt: 'Tríceps Mergulho Sentado (Máquina Dip)',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial (Global)',
    musculosSecundarios: ['Peitoral Inferior', 'Deltoide Anterior'],
    equipamento: 'Máquina Dip Sentada',
    gifUrl: `${CDN}triceps/lever-seated-dip.gif`,
    explicacaoPratica:
      'Ajuste o cinto ou trava das pernas e encoste as costas firmes no encosto com o tronco bem reto (ereto foca tríceps). Empurre as alavancas para baixo mantendo os cotovelos apontados para trás junto ao corpo e suba devagar até um ponto confortável sem deixar os ombros subirem para as orelhas.',
    biomecanicaTecnica:
      'Padrão composto de empurrada vertical inferior guiada: combina extensão de cotovelo (recrutamento intenso de todas as cabeças do tríceps braquial) com extensão/adução glenoumeral (peitoral inferior e deltoide anterior) sob alta estabilidade.',
    instrucoesExecucao: [
      'Mantenha tronco ereto e cotovelos apontando para trás (não abertos).',
      'Empurre até contração firme do tríceps e controle a subida em 2–3 segundos.',
    ],
    dicasPostura: [
      'Se sentir desconforto anterior no ombro, reduza levemente a altura de retorno das alças.',
    ],
    errosComuns: [
      'Encolher os ombros em direção às orelhas no topo da subida.',
    ],
  },

  // ===================== QUADRÍCEPS (9) =====================
  {
    id: 'agachamento-livre-barra',
    nomePt: 'Agachamento Livre com Barra',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps e Glúteo Máximo',
    musculosSecundarios: ['Adutores', 'Eretores da Espinha', 'Core'],
    equipamento: 'Barra Livre e Rack',
    gifUrl: `${CDN}glutes/barbell-full-squat.gif`,
    explicacaoPratica:
      'Apoie a barra firme no trapézio (nunca no pescoço), posicione os pés na largura dos ombros com pontas levemente abertas e sinta o pé inteiro grudado no chão. Puxe o ar travando o abdômen, desça dobrando joelhos e quadril juntos deixando os joelhos seguirem a mesma direção das pontas dos pés, e empurre o chão com força para subir mantendo o peito firme.',
    biomecanicaTecnica:
      'Movimento multiarticular axial em cadeia cinética fechada (plano sagital): realiza extensão simultânea de joelho (quadríceps femoral) e quadril (glúteo máximo e adutor magno), acoplada à flexão plantar controlada (tríceps sural) e forte estabilização isométrica do core e eretores da espinha.',
    instrucoesExecucao: [
      'Distribua o peso no tripé do pé (calcanhar, base do dedão e do dedinho).',
      'Desça em controle até a máxima profundidade sem perder a curvatura neutra da lombar.',
      'Suba empurrando o solo mantendo joelhos alinhados (sem fechar para dentro).',
    ],
    dicasPostura: [
      'Fazer bracing abdominal antes de cada repetição protege a coluna e aumenta a força.',
    ],
    errosComuns: [
      'Valgo dinâmico (joelhos caindo para dentro na subida) ou tirar os calcanhares do chão.',
    ],
  },
  {
    id: 'agachamento-smith',
    nomePt: 'Agachamento no Smith',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps Femoral',
    musculosSecundarios: ['Glúteo Máximo', 'Adutores'],
    equipamento: 'Máquina Smith',
    gifUrl: `${CDN}glutes/smith-squat.gif`,
    explicacaoPratica:
      'Encaixe a barra no trapézio e dê um pequeno passo à frente com os pés (cerca de 15–20 cm à frente da linha da barra) para conseguir descer com o tronco mais ereto. Desça devagar dobrando bem os joelhos mantendo os calcanhares firmes no solo e suba empurrando com controle sem travar os joelhos no topo.',
    biomecanicaTecnica:
      'Agachamento guiado em trajetória vertical fixa: reduz a demanda de equilíbrio anteroposterior, permitindo maior deslocamento anterior do joelho e tronco verticalizado para maximizar o braço de momento sobre o quadríceps femoral.',
    instrucoesExecucao: [
      'Destrave a barra com abdômen firme e pés na largura dos ombros.',
      'Desça em 3 segundos até a coxa passar ou igualar o paralelo.',
      'Suba mantendo tensão contínua no quadríceps.',
    ],
    dicasPostura: [
      'Colocar os pés levemente à frente favorece conforto lombar e grande amplitude de joelho.',
    ],
    errosComuns: [
      'Colocar os pés longe demais à frente e perder estabilidade no fundo da descida.',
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
    explicacaoPratica:
      'Apoie totalmente o bumbum e a lombar no encosto e segure firme nas alças laterais puxando o quadril contra o banco. Posicione os pés na plataforma na largura do quadril, desça controlando até o limite antes de a lombar começar a descolar do encosto e empurre de volta parando um pouco antes de esticar e travar totalmente os joelhos.',
    biomecanicaTecnica:
      'Extensão multiarticular de membros inferiores em cadeia fechada inclinada (45°): promove extensão de joelho (quadríceps) e quadril (glúteo máximo e adutores) sem compressão axial da coluna. Pés mais baixos aumentam o braço de momento do joelho (mais quadríceps).',
    instrucoesExecucao: [
      'Lombar e glúteos 100% colados no banco do início ao fim.',
      'Desça em 2–3 segundos acompanhando o alinhamento joelho–ponta do pé.',
      'Empurre com o pé inteiro sem hiperestender os joelhos no topo.',
    ],
    dicasPostura: [
      'Nunca apoie as mãos nos joelhos para ajudar — segure nas alças laterais do assento.',
    ],
    errosComuns: [
      'Enrolar a lombar (tirar o quadril do banco) no fundo da descida ou travar os joelhos no topo.',
    ],
  },
  {
    id: 'leg-press-horizontal',
    nomePt: 'Leg Press Horizontal (Máquina)',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps Femoral',
    musculosSecundarios: ['Glúteo Máximo', 'Adutores'],
    equipamento: 'Máquina Leg Press Horizontal',
    gifUrl: `${CDN}quads/lever-alternate-leg-press.gif`,
    explicacaoPratica:
      'Regule a distância do assento para começar com os joelhos próximos a 90°–100° sem a lombar arredondar. Apoie bem os pés na plataforma, empurre para frente mantendo os joelhos alinhados aos pés (sem travar totalmente no final) e volte devagar controlando o peso sem bater as placas.',
    biomecanicaTecnica:
      'Padrão multiarticular de extensão de joelho e quadril em plano horizontal guiado: excelente estabilidade lombar e menor sobrecarga hemodinâmica/articular que o Leg 45°, permitindo trabalho bilateral ou unilateral focado em quadríceps e glúteos.',
    instrucoesExecucao: [
      'Ajuste a profundidade do banco conforme sua mobilidade de quadril e tornozelo.',
      'Empurre pelo centro do pé e calcanhar com controle contínuo.',
      'Retorne em 2–3 segundos mantendo tensão constante.',
    ],
    dicasPostura: [
      'Ótima opção para iniciantes, reabilitação ou séries unilaterais de precisão.',
    ],
    errosComuns: [
      'Travar os joelhos bruscamente ou deixar os calcanhares levantarem da placa.',
    ],
  },
  {
    id: 'agachamento-hack',
    nomePt: 'Hack Squat (Agachamento Hack Máquina)',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps (Vasto Lateral, Medial e Reto Femoral)',
    musculosSecundarios: ['Glúteo Máximo', 'Adutores'],
    equipamento: 'Máquina Hack Squat',
    gifUrl: `${CDN}glutes/sled-hack-squat.gif`,
    explicacaoPratica:
      'Encaixe bem os ombros sob as almofadas e cole costas e quadril no encosto. Posicione os pés na plataforma de modo que você consiga descer fundo mantendo os calcanhares totalmente apoiados; desça devagar em 3 segundos deixando os joelhos dobrarem bem e suba firme sem travar os joelhos no topo.',
    biomecanicaTecnica:
      'Agachamento inclinado guiado com máxima estabilidade de tronco: permite flexão profunda de joelho com tronco fixo, maximizando o braço de momento externo sobre o joelho e gerando altíssimo estímulo hipertrófico para todos os vastos do quadríceps.',
    instrucoesExecucao: [
      'Costas e quadril firmemente apoiados durante toda a descida e subida.',
      'Desça controladamente até a amplitude máxima confortável dos joelhos.',
      'Empurre pelo pé inteiro mantendo tensão contínua no quadríceps.',
    ],
    dicasPostura: [
      'Uma das máquinas mais eficazes da academia para hipertrofia isolada de quadríceps.',
    ],
    errosComuns: [
      'Tirar os calcanhares da plataforma ou descolar a lombar do encosto.',
    ],
  },
  {
    id: 'cadeira-extensora',
    nomePt: 'Cadeira Extensora',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps (Ênfase Reto Femoral e Vastos)',
    musculosSecundarios: ['Sartório'],
    equipamento: 'Máquina Extensora',
    gifUrl: `${CDN}quads/lever-leg-extension.gif`,
    explicacaoPratica:
      'Ajuste o encosto para que a dobra do joelho encoste na borda do banco e o eixo de giro da máquina fique alinhado ao seu joelho, com o rolo apoiado logo acima do tornozelo. Segure firme nas alças para colar o bumbum no banco, estique as pernas até o topo segurando 1 segundo firme e desça devagar em 2–3 segundos.',
    biomecanicaTecnica:
      'Isolamento monoarticular de extensão de joelho em cadeia cinética aberta (plano sagital): é o principal exercício para recrutar integralmente o reto femoral (que trabalha com baixa ativação em agachamentos por ser biarticular), além dos vastos medial, lateral e intermédio.',
    instrucoesExecucao: [
      'Alinhe o eixo do joelho ao marcador lateral da máquina.',
      'Suba com controle e faça 1 segundo de contração isométrica no topo.',
      'Desça em 2–3 segundos sem deixar as placas baterem.',
    ],
    dicasPostura: [
      'Recostar levemente o encosto aumenta o alongamento proximal do reto femoral.',
    ],
    errosComuns: [
      'Chutar o peso usando embalo e soltar a descida rápido demais.',
    ],
  },
  {
    id: 'agachamento-bulgaro',
    nomePt: 'Agachamento Búlgaro com Halteres',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps e Glúteo Máximo',
    musculosSecundarios: ['Glúteo Médio (Estabilizador)', 'Adutores', 'Core'],
    equipamento: 'Halteres e Banco',
    gifUrl: `${CDN}quads/dumbbell-single-leg-split-squat.gif`,
    explicacaoPratica:
      'Apoie o peito do pé de trás em um banco e dê um passo firme à frente mantendo os pés alinhados na largura do quadril (não um exatamente atrás do outro, para não perder equilíbrio). Desça levando o joelho de trás em direção ao chão com o peso concentrado na perna da frente, e empurre o chão com o pé da frente para subir.',
    biomecanicaTecnica:
      'Padrão unilateral multiarticular de membros inferiores: promove extensão de joelho e quadril em grande amplitude na perna de apoio (quadríceps e glúteo máximo), com recrutamento elevado de glúteo médio e adutores para estabilização pélvica no plano frontal.',
    instrucoesExecucao: [
      'Tronco mais ereto foca quadríceps; leve inclinação frontal (~15°–20°) aumenta o trabalho de glúteos.',
      'Mantenha o joelho da frente alinhado à ponta do pé.',
      'Desça em controle e suba empurrando pelo pé inteiro da frente.',
    ],
    dicasPostura: [
      'A perna de trás serve apenas como apoio de equilíbrio — 85%+ da força vem da perna da frente.',
    ],
    errosComuns: [
      'Alinhar os pés em linha reta (corda bamba) ou empurrar demais com a perna de trás.',
    ],
  },
  {
    id: 'afundo-passada-halteres',
    nomePt: 'Afundo / Avanço com Halteres',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps e Glúteo Máximo',
    musculosSecundarios: ['Isquiotibiais', 'Glúteo Médio', 'Core'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}glutes/dumbbell-contralateral-forward-lunge.gif`,
    explicacaoPratica:
      'Mantenha os pés afastados na largura do quadril (como trilhos de trem) ao dar o passo à frente. Desça dobrando os dois joelhos de forma controlada até o joelho de trás quase encostar no chão, mantendo o tronco firme, e empurre pelo pé da frente para retornar.',
    biomecanicaTecnica:
      'Exercício multiarticular unilateral/assimétrico no plano sagital: executa extensão de joelho (quadríceps) e extensão de quadril (glúteo máximo), exigindo controle excêntrico de desaceleração e estabilização lombopélvica.',
    instrucoesExecucao: [
      'Dê um passo largo o suficiente para manter o calcanhar da frente firme no chão.',
      'Mantenha o joelho alinhado ao segundo dedo do pé.',
      'Suba com controle mantendo o peito erguido.',
    ],
    dicasPostura: [
      'Passada um pouco mais curta foca quadríceps; mais longa recruta mais glúteo.',
    ],
    errosComuns: [
      'Deixar o joelho da frente cair para dentro ou bater o joelho de trás no chão.',
    ],
  },
  {
    id: 'cadeira-adutora',
    nomePt: 'Cadeira Adutora',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Adutores do Quadril (Magno, Longo e Curto)',
    musculosSecundarios: ['Grácil', 'Pectíneo'],
    equipamento: 'Máquina Adutora',
    gifUrl: `${CDN}adductors/lever-seated-hip-adduction.gif`,
    explicacaoPratica:
      'Ajuste a abertura inicial em um ângulo que alongue bem a parte interna das coxas sem causar dor na virilha e apoie bem as costas no banco. Feche as pernas de forma firme até os apoios se encontrarem, segure 1 segundo apertando a parte interna das coxas e abra devagar controlando o peso até o final.',
    biomecanicaTecnica:
      'Movimento monoarticular no plano frontal: realiza adução pura do quadril sob torque constante (agonistas: adutor magno, adutor longo, adutor curto, grácil e pectíneo), contribuindo para volume interno de coxa e estabilidade de quadril em agachamentos.',
    instrucoesExecucao: [
      'Mantenha costas e quadril estabilizados no banco segurando nas alças.',
      'Feche controladamente com pico de contração de 1s.',
      'Retorne em 3 segundos explorando o alongamento seguro dos adutores.',
    ],
    dicasPostura: [
      'Controle na abertura evita estiramentos na região inguinal.',
    ],
    errosComuns: [
      'Fazer repetições rápidas batendo as placas ou usando impulso do tronco.',
    ],
  },

  // ===================== POSTERIORES (4) =====================
  {
    id: 'mesa-flexora',
    nomePt: 'Mesa Flexora (Deitado)',
    grupoMuscular: 'Posteriores',
    musculoPrimario: 'Isquiotibiais (Bíceps Femoral e Semitendíneo)',
    musculosSecundarios: ['Gastrocnêmio (Panturrilha)'],
    equipamento: 'Máquina Mesa Flexora',
    gifUrl: `${CDN}hamstrings/lever-lying-leg-curl.gif`,
    explicacaoPratica:
      'Deite alinhando os joelhos à dobra da almofada e posicione o rolo logo acima dos calcanhares. Aperte o quadril contra o banco o tempo todo — não deixe o bumbum levantar quando puxar o peso! Dobre os joelhos trazendo o rolo em direção aos glúteos, segure 1 segundo e desça devagar em 3 segundos.',
    biomecanicaTecnica:
      'Flexão monoarticular de joelho em cadeia aberta com quadril estendido (plano sagital): trabalha as quatro porções dos isquiotibiais (incluindo cabeça curta do bíceps femoral) com pico de contração encurtada, exigindo estabilização pélvica contra anteversão compensatória.',
    instrucoesExecucao: [
      'Pressione o quadril firme contra o estofado durante toda a série.',
      'Puxe com amplitude total mantendo os pés neutros/levemente em dorsiflexão.',
      'Desça em 3 segundos sem deixar as placas baterem.',
    ],
    dicasPostura: [
      'Colar o quadril no banco impede que a lombar roube a tensão dos posteriores.',
    ],
    errosComuns: [
      'Levantar o quadril do banco ao puxar cargas altas.',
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
    explicacaoPratica:
      'Alinhe o eixo da máquina ao centro dos joelhos e aperte bem a trava sobre as coxas para que elas não saiam do lugar. Puxe o rolo inferior para baixo e para trás com máxima amplitude até sentir a parte de trás da coxa contrair forte, segure 1 segundo e volte devagar aproveitando o alongamento completo lá na frente.',
    biomecanicaTecnica:
      'Flexão monoarticular de joelho com o quadril mantido em flexão (~90°): coloca os isquiotibiais biarticulares em maior comprimento sarcomérico inicial, promovendo hipertrofia significativamente superior (evidência de stretch-mediated hypertrophy) frente à variação deitada.',
    instrucoesExecucao: [
      'Trave firmemente o rolo superior sobre a coxa e apoie a lombar.',
      'Puxe até a flexão máxima com 1 segundo de pausa.',
      'Retorne controlando em 3 segundos até extensão quase completa.',
    ],
    dicasPostura: [
      'Inclinar levemente o tronco à frente (mantendo coluna reta) acentua ainda mais o alongamento posterior.',
    ],
    errosComuns: [
      'Deixar a trava da coxa frouxa ou encurtar a volta do movimento.',
    ],
  },
  {
    id: 'flexora-em-pe-maquina',
    nomePt: 'Flexora Unilateral (Máquina)',
    grupoMuscular: 'Posteriores',
    musculoPrimario: 'Isquiotibiais (Unilateral)',
    musculosSecundarios: ['Gastrocnêmio', 'Glúteo Médio (Perna de Apoio)'],
    equipamento: 'Máquina Flexora Unilateral',
    gifUrl: `${CDN}hamstrings/lever-kneeling-leg-curl.gif`,
    explicacaoPratica:
      'Apoie bem a coxa e o tronco na almofada com o joelho alinhado ao pivô da máquina e o rolo atrás do tornozelo. Flexione uma perna de cada vez trazendo o calcanhar em direção ao glúteo sem girar ou levantar o quadril, segure 1 segundo no topo e desça devagar.',
    biomecanicaTecnica:
      'Flexão unilateral de joelho em cadeia cinética aberta: isola os isquiotibiais de cada membro individualmente, otimizando foco neural e corrigindo desequilíbrios de força entre posterior direito e esquerdo.',
    instrucoesExecucao: [
      'Mantenha quadril firme contra o apoio durante toda a repetição.',
      'Suba com controle, segure 1s e controle a descida em 3s.',
    ],
    dicasPostura: [
      'Comece sempre pela perna menos forte para igualar o estímulo.',
    ],
    errosComuns: [
      'Arquear a lombar ou dar impulso com o quadril ao puxar.',
    ],
  },
  {
    id: 'stiff-barra',
    nomePt: 'Stiff / Levantamento Terra Romeno (RDL)',
    grupoMuscular: 'Posteriores',
    musculoPrimario: 'Isquiotibiais e Glúteo Máximo',
    musculosSecundarios: ['Eretores da Espinha', 'Latíssimo do Dorso (Estabilização)'],
    equipamento: 'Barra Livre',
    gifUrl: `${CDN}glutes/barbell-romanian-deadlift.gif`,
    explicacaoPratica:
      'Fique em pé segurando a barra encostada nas coxas com os joelhos apenas destravados (leve dobra fixa). Em vez de pensar em "descer a barra até o chão", pense em empurrar o bumbum lá para trás mantendo a barra raspando nas pernas e as costas 100% retas; assim que o quadril parar de ir para trás e você sentir os posteriores bem alongados, empurre o quadril para frente apertando os glúteos para subir.',
    biomecanicaTecnica:
      'Padrão dominante de dobradiça de quadril (hip hinge) no plano sagital: executa extensão de quadril sob alta tensão excêntrica em posição alongada dos isquiotibiais e glúteo máximo, com estabilização isométrica intensa de eretores da espinha e dorsais.',
    instrucoesExecucao: [
      'Mantenha a barra sempre colada às coxas e canelas (braço de alavanca curto para a lombar).',
      'Desça em 3 segundos parando logo abaixo do joelho/meio da canela sem curvar a coluna.',
      'Suba contraindo glúteos e posteriores até ficar ereto sem jogar a lombar para trás.',
    ],
    dicasPostura: [
      'Ative as axilas (dorsais) como se quisesse "encostar a barra na perna" o tempo todo.',
    ],
    errosComuns: [
      'Arredondar a lombar tentando encostar a barra no chão ou afastar a barra das pernas.',
    ],
  },

  // ===================== GLÚTEOS (5) =====================
  {
    id: 'elevacao-pelvica-barra',
    nomePt: 'Elevação Pélvica com Barra (Hip Thrust)',
    grupoMuscular: 'Glúteos',
    musculoPrimario: 'Glúteo Máximo',
    musculosSecundarios: ['Isquiotibiais', 'Quadríceps', 'Core'],
    equipamento: 'Barra, Almofada e Banco',
    gifUrl: `${CDN}glutes/barbell-glute-bridge-two-legs-on-bench-male.gif`,
    explicacaoPratica:
      'Apoie a base das escápulas (meio das costas) no banco, coloque a almofada com a barra sobre a dobra do quadril e posicione os pés para que as canelas fiquem retas (90°) quando você subir. Olhe sempre para frente (queixo levemente recolhido), empurre pelos calcanhares subindo o quadril até alinhar com o tronco, aperte forte os glúteos por 1 segundo sem arquear a lombar e desça controlado.',
    biomecanicaTecnica:
      'Extensão de quadril com vetor de força anteroposterior (horizontal): gera pico máximo de torque exatamente na extensão completa do quadril, maximizando a ativação do glúteo máximo com menor participação limitante da lombar.',
    instrucoesExecucao: [
      'Mantenha costelas fechadas e olhar à frente (não jogue a cabeça para trás no banco).',
      'Suba com leve retroversão pélvica no topo e segure 1 segundo.',
      'Desça em 2–3 segundos mantendo tensão ativa nos glúteos.',
    ],
    dicasPostura: [
      'Se sentir muito a parte da frente da coxa, afaste levemente os pés; se sentir muito posterior, aproxime um pouco.',
    ],
    errosComuns: [
      'Hiperestender a lombar no topo ou jogar a cabeça para trás perdendo o encaixe das costelas.',
    ],
  },
  {
    id: 'elevacao-pelvica-maquina',
    nomePt: 'Elevação Pélvica / Extensão de Quadril Máquina',
    grupoMuscular: 'Glúteos',
    musculoPrimario: 'Glúteo Máximo',
    musculosSecundarios: ['Isquiotibiais', 'Estabilizadores do Core'],
    equipamento: 'Máquina de Glúteo / Hip Thrust',
    gifUrl: `${CDN}glutes/lever-hip-extension-v-2.gif`,
    explicacaoPratica:
      'Ajuste o apoio ou cinto da máquina confortavelmente na linha do quadril e firme os pés na plataforma com os joelhos alinhados. Empurre o quadril até a extensão completa contraindo firme os glúteos por 1 segundo — sem compensar jogando a lombar — e retorne devagar mantendo o músculo sob tensão.',
    biomecanicaTecnica:
      'Extensão de quadril guiada com perfil de carga contínuo: concentra torque mecânico sobre o glúteo máximo durante todo o arco articular com setup rápido, seguro e sem deslocamento de barra livre.',
    instrucoesExecucao: [
      'Estabilize tronco e core mantendo alinhamento pélvico neutro.',
      'Contraia forte no pico por 1s e controle toda a fase excêntrica.',
    ],
    dicasPostura: [
      'Excelente máquina para alta sobrecarga progressiva em glúteos com conforto máximo.',
    ],
    errosComuns: [
      'Realizar movimentos curtos e acelerados sem pausa de contração.',
    ],
  },
  {
    id: 'gluteo-cabo-coice',
    nomePt: 'Coice / Extensão de Quadril na Polia',
    grupoMuscular: 'Glúteos',
    musculoPrimario: 'Glúteo Máximo',
    musculosSecundarios: ['Isquiotibiais', 'Glúteo Médio (Apoio)'],
    equipamento: 'Polia Baixa com Tornozeleira',
    gifUrl: `${CDN}glutes/cable-standing-hip-extension.gif`,
    explicacaoPratica:
      'Prenda a tornozeleira na polia baixa, segure a estrutura da máquina inclinando levemente o tronco à frente com a coluna neutra. Empurre a perna para trás (e levemente para fora em ~15°) pensando em levar o calcanhar para trás usando o glúteo — pare antes de a lombar arquear — segure 1 segundo e volte devagar.',
    biomecanicaTecnica:
      'Extensão unilateral de quadril no plano sagital/oblíquo sob tensão contínua do cabo: isola o glúteo máximo sem fadiga axial, com glúteo médio contralateral estabilizando a pelve na perna de apoio.',
    instrucoesExecucao: [
      'Trave o abdômen para manter a lombar completamente imóvel.',
      'Estenda o quadril para trás mantendo leve flexão de joelho.',
      'Pause 1 segundo na contração e retorne devagar.',
    ],
    dicasPostura: [
      'Subir a perna alto demais faz a lombar trabalhar no lugar do glúteo — foque em contração limpa.',
    ],
    errosComuns: [
      'Dar chutes com embalo arqueando a coluna lombar.',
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
    explicacaoPratica:
      'Segure os halteres colados à frente/lateral das coxas, abra o peito e dobre levemente os joelhos (um pouco mais que no stiff reto). Empurre o quadril bem para trás mantendo as costas retas e os halteres próximos às pernas; quando sentir o glúteo alongar ao máximo, empurre o chão subindo e apertando os glúteos.',
    biomecanicaTecnica:
      'Dobradiça de quadril com leve aumento da flexão de joelho (~20°–25°): reduz a insuficiência passiva dos isquiotibiais e amplia o braço de momento para a extensão de quadril pelo glúteo máximo em grande amplitude alongada.',
    instrucoesExecucao: [
      'Halteres sempre próximos às pernas e escápulas encaixadas.',
      'Empurre o quadril para trás em 3 segundos sem arredondar a lombar.',
      'Suba contraindo firmemente o glúteo ao alinhar o tronco.',
    ],
    dicasPostura: [
      'Halteres permitem trajetória super natural e confortável para ombros e quadris.',
    ],
    errosComuns: [
      'Afastar os halteres do corpo, aumentando demais a sobrecarga lombar.',
    ],
  },
  {
    id: 'cadeira-abdutora',
    nomePt: 'Cadeira Abdutora',
    grupoMuscular: 'Glúteos',
    musculoPrimario: 'Glúteo Médio e Máximo (Fibras Superiores)',
    musculosSecundarios: ['Glúteo Mínimo', 'Tensor da Fáscia Lata'],
    equipamento: 'Máquina Abdutora',
    gifUrl: `${CDN}abductors/lever-seated-hip-abduction.gif`,
    explicacaoPratica:
      'Sente-se firme (costas retas ou levemente inclinadas à frente mantendo a coluna alinhada) e apoie a lateral dos joelhos nas almofadas. Empurre os joelhos para fora abrindo as pernas com força controlada, segure 1 segundo na abertura máxima sentindo a lateral superior do glúteo e volte devagar sem deixar as placas baterem.',
    biomecanicaTecnica:
      'Movimento monoarticular de abdução de quadril com quadril flexionado (~90°): recruta intensamente o glúteo médio, glúteo mínimo e fibras superiores do glúteo máximo, fortalecendo o contorno lateral e a estabilidade pélvica.',
    instrucoesExecucao: [
      'Mantenha a coluna neutra e pés relaxados no apoio.',
      'Abra ao máximo com pausa de 1s na contração.',
      'Retorne em 2–3 segundos mantendo tensão constante.',
    ],
    dicasPostura: [
      'Inclinar o tronco ligeiramente à frente com coluna reta aumenta o alongamento das fibras glúteas.',
    ],
    errosComuns: [
      'Executar repetições curtíssimas e aceleradas usando balanço.',
    ],
  },

  // ===================== PANTURRILHAS (3) =====================
  {
    id: 'panturrilha-em-pe',
    nomePt: 'Panturrilha em Pé na Máquina',
    grupoMuscular: 'Panturrilhas',
    musculoPrimario: 'Gastrocnêmio (Cabeça Medial e Lateral)',
    musculosSecundarios: ['Sóleo'],
    equipamento: 'Máquina Panturrilha em Pé',
    gifUrl: `${CDN}calves/lever-standing-calf-raise.gif`,
    explicacaoPratica:
      'Apoie a parte da frente dos pés na plataforma mantendo os joelhos estendidos (sem travar com força). Desça os calcanhares até o máximo lá embaixo e faça uma pausa real de 2 segundos antes de subir — isso impede o tendão de funcionar como mola — e suba o mais alto possível apertando a panturrilha por 1 segundo.',
    biomecanicaTecnica:
      'Flexão plantar monoarticular do tornozelo no plano sagital com joelho em extensão: posiciona o gastrocnêmio (biarticular) em estiramento ideal para máximo recrutamento, enquanto a pausa isométrica inferior dissipa a energia elástica do tendão de Aquiles.',
    instrucoesExecucao: [
      'Desça em amplitude completa e pause 2 segundos no alongamento máximo.',
      'Suba na ponta dos pés (empurrando pelo dedão) e segure 1s no topo.',
      'Evite dobrar os joelhos para ajudar a subir a carga.',
    ],
    dicasPostura: [
      'A pausa no fundo transforma completamente os resultados da panturrilha.',
    ],
    errosComuns: [
      'Quicar rápido embaixo usando apenas o rebote elástico do tendão.',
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
    explicacaoPratica:
      'Sente-se com os joelhos dobrados a 90° e apoie a almofada logo acima dos joelhos. Desça os calcanhares devagar até sentir alongar fundo na parte baixa da panturrilha, pause 2 segundos embaixo e suba o máximo possível contraindo firme por 1 segundo.',
    biomecanicaTecnica:
      'Flexão plantar do tornozelo com joelho flexionado a 90°: coloca o gastrocnêmio em insuficiência ativa relativa, transferindo a demanda primária para o músculo sóleo (monoarticular profundo), responsável por largura e densidade da perna.',
    instrucoesExecucao: [
      'Amplitude total embaixo com pausa de 2 segundos.',
      'Extensão completa do tornozelo no topo com controle.',
    ],
    dicasPostura: [
      'Combinação perfeita com a panturrilha em pé para desenvolvimento completo do tríceps sural.',
    ],
    errosComuns: [
      'Colocar carga excessiva e fazer apenas 30% do movimento.',
    ],
  },
  {
    id: 'panturrilha-leg-press',
    nomePt: 'Panturrilha no Leg Press 45°',
    grupoMuscular: 'Panturrilhas',
    musculoPrimario: 'Gastrocnêmio (Medial e Lateral)',
    musculosSecundarios: ['Sóleo'],
    equipamento: 'Máquina Leg Press 45°',
    gifUrl: `${CDN}calves/sled-45-calf-press.gif`,
    explicacaoPratica:
      'Apoie apenas a parte anterior dos pés na borda inferior da plataforma do Leg Press com as pernas quase estendidas (nunca hiperestendidas) e travas de segurança posicionadas. Deixe a plataforma empurrar seus pés para baixo até alongar bem, segure 2 segundos e empurre com as pontas dos pés até contrair ao máximo.',
    biomecanicaTecnica:
      'Flexão plantar com joelhos estendidos sem compressão axial nos ombros/coluna: recruta prioritariamente o gastrocnêmio com excelente estabilidade corporal para sobrecarga progressiva.',
    instrucoesExecucao: [
      'Mantenha microflexão de segurança nos joelhos (nunca trave).',
      'Pausa de 2s no alongamento e 1s na contração máxima.',
    ],
    dicasPostura: [
      'Ótima alternativa quando a máquina de panturrilha em pé estiver ocupada ou desconfortável para a coluna.',
    ],
    errosComuns: [
      'Apoiar muito pouco o pé na borda (risco de escorregar) ou quicar rápido.',
    ],
  },

  // ===================== ABDÔMEN (5) =====================
  {
    id: 'abdominal-cabo-ajoelhado',
    nomePt: 'Abdominal na Polia Alta (Crunch Cabo)',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Reto Abdominal',
    musculosSecundarios: ['Oblíquos Externos'],
    equipamento: 'Polia Alta com Corda',
    gifUrl: `${CDN}abs/cable-kneeling-crunch.gif`,
    explicacaoPratica:
      'Ajoelhe-se firme mantendo o quadril parado (não sente nos calcanhares) e segure a corda encostada ao lado da cabeça. Em vez de apenas abaixar o corpo reto, enrole as costas aproximando as costelas do quadril enquanto solta todo o ar — como se estivesse espremendo uma esponja na barriga — e volte devagar.',
    biomecanicaTecnica:
      'Flexão dinâmica da coluna toracolombar no plano sagital com sobrecarga progressiva: isola o reto abdominal aproximando o processo xifoide da sínfise púbica, reduzindo a dominância dos flexores do quadril.',
    instrucoesExecucao: [
      'Mantenha o quadril fixo durante toda a execução.',
      'Solte o ar ao enrolar a coluna e contraia forte por 1s embaixo.',
      'Retorne controlando até alongar suavemente o abdômen.',
    ],
    dicasPostura: [
      'Um dos melhores exercícios para hipertrofia real de abdômen por permitir progressão de carga.',
    ],
    errosComuns: [
      'Apenas inclinar o tronco reto para baixo dobrando o quadril sem flexionar a coluna.',
    ],
  },
  {
    id: 'abdominal-maquina-sentado',
    nomePt: 'Abdominal Crunch na Máquina',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Reto Abdominal',
    musculosSecundarios: ['Oblíquos'],
    equipamento: 'Máquina Abdominal',
    gifUrl: `${CDN}abs/lever-seated-crunch.gif`,
    explicacaoPratica:
      'Ajuste o banco para que o eixo de giro da máquina fique alinhado à linha do seu abdômen/lombar. Segure as alças sem puxar com força pelos braços, solte o ar e enrole o tronco para frente aproximando as costelas do quadril, segure 1 segundo e volte devagar controlando o peso.',
    biomecanicaTecnica:
      'Flexão espinhal guiada com resistência ajustável: concentra a ação concêntrica e excêntrica no reto abdominal com trajetória padronizada e mínimo recrutamento compensatório de iliopsoas.',
    instrucoesExecucao: [
      'Enrole a coluna (flexão de tronco), não apenas incline reto.',
      'Expire totalmente na descida e controle o retorno em 2–3 segundos.',
    ],
    dicasPostura: [
      'Foque na sensação de "encolher" a barriga aproximando peito e pelve.',
    ],
    errosComuns: [
      'Puxar a carga com os braços e pescoço ou deixar as placas baterem.',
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
    explicacaoPratica:
      'Pendure-se firme estabilizando o corpo sem balançar. Eleve as pernas (ou joelhos dobrados para começar) e, no topo, faça o detalhe mais importante: enrole o quadril para cima apontando o bumbum ligeiramente à frente — é isso que realmente ativa o abdômen — e desça freando para não balançar.',
    biomecanicaTecnica:
      'Flexão de quadril seguida de retroversão pélvica ativa (flexão lombar reversa): enquanto o iliopsoas e reto femoral elevam os membros até ~90°, a retroversão pélvica acima desse ponto impõe alta tensão concêntrica sobre o reto abdominal e oblíquos.',
    instrucoesExecucao: [
      'Inicie sempre de posição estática, sem balanço.',
      'Faça retroversão da pelve no topo soltando o ar.',
      'Desça controladamente em 2–3 segundos.',
    ],
    dicasPostura: [
      'Se ainda for difícil com pernas esticadas, comece elevando os joelhos flexionados com enrolamento pélvico.',
    ],
    errosComuns: [
      'Usar embalo para jogar as pernas e parar sem enrolar o quadril.',
    ],
  },
  {
    id: 'prancha-isometrica',
    nomePt: 'Prancha Abdominal Isométrica',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Transverso do Abdômen e Core Profundo',
    musculosSecundarios: ['Reto Abdominal', 'Glúteos', 'Serrátil Anterior'],
    equipamento: 'Peso Corporal',
    gifUrl: `${CDN}abs/weighted-front-plank.gif`,
    explicacaoPratica:
      'Apoie os antebraços exatamente abaixo dos ombros, contraia forte os glúteos e puxe o umbigo para dentro encaixando o quadril (como se quisesse esconder o bumbum) para a lombar ficar totalmente firme. Mantenha o corpo em linha reta respirando de forma calma e contínua.',
    biomecanicaTecnica:
      'Exercício isométrico de antiextensão lombar: gera alta coativação do transverso do abdômen, reto abdominal, oblíquos e glúteo máximo para resistir ao torque gravitacional de extensão espinhal, fortalecendo a transferência de força para exercícios compostos.',
    instrucoesExecucao: [
      'Corpo alinhado da cabeça aos calcanhares com olhar para o chão.',
      'Contraia glúteos e abdômen ativamente (não fique apenas "pendurado" na lombar).',
    ],
    dicasPostura: [
      '30–45 segundos com contração máxima valem muito mais que 2 minutos com a lombar caída.',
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
    explicacaoPratica:
      'Deite de barriga para cima com os joelhos dobrados e os pés apoiados no chão, mantendo um espaço de um punho entre o queixo e o peito. Solte o ar e tire apenas as escápulas (parte de cima das costas) do chão aproximando as costelas do quadril, sem puxar o pescoço com as mãos, e desça devagar.',
    biomecanicaTecnica:
      'Flexão espinhal torácica/lombar superior no plano sagital: recruta seletivamente o reto abdominal mantendo a lombar apoiada ao solo para minimizar o recrutamento dos flexores de quadril.',
    instrucoesExecucao: [
      'Apoie apenas as pontas dos dedos ao lado da cabeça ou cruze os braços no peito.',
      'Expire totalmente na contração e segure 1 segundo no topo.',
      'Desça controladamente mantendo leve tensão abdominal.',
    ],
    dicasPostura: [
      'Não precisa subir até sentar — a flexão real do abdômen acontece nos primeiros 30°–40°.',
    ],
    errosComuns: [
      'Puxar a cabeça para frente com as mãos forçando a coluna cervical.',
    ],
  },
];

// Agrupa por grupo muscular na ordem oficial para navegação limpa (135 exercícios validados)
export const EXERCISE_LIBRARY: ExerciseLibraryItem[] = MUSCLE_GROUPS.flatMap(
  (group) => [
    ...CORE_EXERCISES.filter((ex) => ex.grupoMuscular === group),
    ...EXTENDED_EXERCISES.filter((ex) => ex.grupoMuscular === group),
  ]
);

export function getDefaultGifForMuscleGroup(muscleGroup?: string): string {
  const norm = (muscleGroup || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const match = EXERCISE_LIBRARY.find((ex) =>
    ex.grupoMuscular
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .includes(norm)
  );
  return match?.gifUrl ?? EXERCISE_LIBRARY[0].gifUrl;
}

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
