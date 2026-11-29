import type { ExerciseLibraryItem } from '../types/app.ts';

const CDN = 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@main/';

/**
 * Expansão V3.2 da Biblioteca de Exercícios EGYM (+67 exercícios = 135 no total).
 * 100% das URLs validadas via HTTP 200 + Content-Type: image/gif.
 */
export const EXTENDED_EXERCISES: ExerciseLibraryItem[] = [
  // ===================== PEITO (+6 -> 18 total) =====================
  {
    id: 'supino-reto-halteres',
    nomePt: 'Supino Reto com Halteres',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Maior (Esternocostal)',
    musculosSecundarios: ['Deltoide Anterior', 'Tríceps Braquial'],
    equipamento: 'Halteres e Banco Reto',
    gifUrl: `${CDN}pectorals/dumbbell-bench-press.gif`,
    explicacaoPratica:
      'Deite no banco reto apoiando bem as costas e mantendo os ombros encaixados no banco o tempo todo. Desça os halteres ao lado do peito com os cotovelos levemente fechados (~45°, nunca abertos a 90°) até sentir alongar bem o peitoral e empurre para cima em arco controlado sem bater um halter no outro.',
    biomecanicaTecnica:
      'Empurrada horizontal multiarticular bilateral independente no plano transversal: executa adução horizontal glenoumeral em amplitude ampliada (peitoral maior e deltoide anterior) acoplada à extensão de cotovelo (tríceps braquial), com maior demanda de estabilização escapular e correção de assimetrias.',
    instrucoesExecucao: [
      'Pés firmes no solo, glúteos apoiados e escápulas fechadas contra o banco.',
      'Desça em 2–3 segundos mantendo antebraços verticais.',
      'Empurre firme sem desencostar os ombros do banco no topo.',
    ],
    dicasPostura: ['Permite trajetória mais natural dos ombros e maior amplitude inferior que a barra.'],
    errosComuns: ['Abrir demais os cotovelos ou bater os halteres no topo perdendo tensão muscular.'],
  },
  {
    id: 'supino-reto-smith',
    nomePt: 'Supino Reto no Smith',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Maior Medial',
    musculosSecundarios: ['Deltoide Anterior', 'Tríceps Braquial'],
    equipamento: 'Máquina Smith e Banco Reto',
    gifUrl: `${CDN}pectorals/smith-bench-press.gif`,
    explicacaoPratica:
      'Posicione o banco de forma que a barra guiada desça exatamente na linha média/inferior do peitoral. Feche as escápulas contra o banco, desça em controle até próximo ao peito com cotovelos levemente fechados e empurre de forma contínua aproveitando a estabilidade do trilho.',
    biomecanicaTecnica:
      'Empurrada horizontal guiada em plano único fixo: combina adução horizontal glenoumeral (peitoral maior esternocostal) e extensão de cotovelo (tríceps braquial) com redução da demanda estabilizadora, favorecendo hipertrofia próxima à falha com segurança.',
    instrucoesExecucao: [
      'Alinhe o banco antes de carregar as anilhas.',
      'Desça em 3 segundos sem quicar a barra no peitoral.',
      'Empurre firme mantendo punhos neutros e escápulas travadas.',
    ],
    dicasPostura: ['Use os pinos de segurança do Smith para treinar pesado com autonomia.'],
    errosComuns: ['Deixar a barra descer na direção do pescoço por desalinhamento do banco.'],
  },
  {
    id: 'supino-inclinado-smith',
    nomePt: 'Supino Inclinado no Smith',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Superior (Porção Clavicular)',
    musculosSecundarios: ['Deltoide Anterior', 'Tríceps Braquial'],
    equipamento: 'Máquina Smith e Banco 30°',
    gifUrl: `${CDN}pectorals/smith-incline-bench-press.gif`,
    explicacaoPratica:
      'Coloque o banco inclinado a 30° alinhado para a barra descer na parte alta do peitoral (dois dedos abaixo da clavícula). Encoste bem os ombros no encosto, desça devagar sem abrir os cotovelos em 90° e suba mantendo foco total na contração do peitoral superior.',
    biomecanicaTecnica:
      'Empurrada inclinada guiada: recruta prioritariamente as fibras claviculares do peitoral maior e deltoide anterior via flexão/adução horizontal do ombro, com extensão de cotovelo pelo tríceps e estabilidade máxima de trajetória.',
    instrucoesExecucao: [
      'Ajuste a inclinação em ~30° e teste o alinhamento com a barra vazia.',
      'Desça em 3 segundos até a região clavicular e empurre sem desencostar os ombros.',
    ],
    dicasPostura: ['Excelente opção para progressão de carga no peitoral superior.'],
    errosComuns: ['Inclinar o banco em 45°+ e transformar o exercício em desenvolvimento de ombros.'],
  },
  {
    id: 'supino-declinado-barra',
    nomePt: 'Supino Declinado com Barra',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Inferior e Esternocostal',
    musculosSecundarios: ['Tríceps Braquial', 'Deltoide Anterior'],
    equipamento: 'Barra Livre e Banco Declinado',
    gifUrl: `${CDN}pectorals/barbell-decline-bench-press.gif`,
    explicacaoPratica:
      'Trave bem as pernas no apoio do banco declinado e mantenha as escápulas coladas ao encosto. Desça a barra de forma controlada até a parte baixa do peitoral mantendo cotovelos alinhados e empurre com firmeza sem perder o encaixe dos ombros.',
    biomecanicaTecnica:
      'Empurrada horizontal declinada no plano transversal/frontal: alinha a linha de força às fibras abdominais e esternocostais inferiores do peitoral maior por meio de adução horizontal glenoumeral e extensão de cotovelo.',
    instrucoesExecucao: [
      'Prenda os tornozelos firmemente antes de destravar a barra.',
      'Desça controladamente até a linha inferior do peitoral.',
      'Empurre em linha limpa sem bater os cotovelos no topo.',
    ],
    dicasPostura: ['Reduz a solicitação da porção anterior do ombro comparado ao supino inclinado.'],
    errosComuns: ['Descer a barra em direção ao pescoço ou soltar o peso rápido demais.'],
  },
  {
    id: 'crucifixo-inclinado-halteres',
    nomePt: 'Crucifixo Inclinado com Halteres',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Superior (Clavicular)',
    musculosSecundarios: ['Deltoide Anterior'],
    equipamento: 'Halteres e Banco 30°',
    gifUrl: `${CDN}pectorals/dumbbell-incline-fly.gif`,
    explicacaoPratica:
      'No banco em 30°, mantenha as costas e ombros apoiados e uma pequena dobrinha fixa nos cotovelos. Abra os braços devagar em arco amplo até sentir o peitoral superior alongar confortavelmente, e feche o arco pensando em aproximar os cotovelos acima do peito.',
    biomecanicaTecnica:
      'Isolamento monoarticular no plano transversal inclinado: realiza adução horizontal glenoumeral enfatizando fibras claviculares do peitoral maior com pico de torque na posição alongada.',
    instrucoesExecucao: [
      'Mantenha o ângulo dos cotovelos congelado do início ao fim.',
      'Abra em 3 segundos e feche de forma fluida sem bater os halteres.',
    ],
    dicasPostura: ['Use carga moderada para privilegiar amplitude limpa e proteção do ombro.'],
    errosComuns: ['Dobrar os braços na descida transformando o crucifixo em supino.'],
  },
  {
    id: 'flexao-de-braco',
    nomePt: 'Flexão de Braço (Push-Up)',
    grupoMuscular: 'Peito',
    musculoPrimario: 'Peitoral Maior',
    musculosSecundarios: ['Tríceps Braquial', 'Deltoide Anterior', 'Core', 'Serrátil Anterior'],
    equipamento: 'Peso Corporal',
    gifUrl: `${CDN}pectorals/push-up.gif`,
    explicacaoPratica:
      'Apoie as mãos um pouco mais abertas que os ombros, trave abdômen e glúteos para manter o corpo reto feito uma prancha (não deixe o quadril cair!). Desça o peito até quase encostar no chão mantendo os cotovelos em diagonal para trás (~45°) e empurre o chão com força até estender os braços.',
    biomecanicaTecnica:
      'Empurrada horizontal multiarticular em cadeia cinética fechada: combina adução horizontal glenoumeral (peitoral maior e deltoide anterior), extensão de cotovelo (tríceps), protração escapular livre (serrátil anterior) e antiextensão isométrica do core.',
    instrucoesExecucao: [
      'Corpo alinhado da cabeça aos calcanhares o tempo todo.',
      'Desça em 2–3 segundos mantendo cotovelos a ~45° do tronco.',
      'Empurre o solo mantendo o abdômen firme.',
    ],
    dicasPostura: ['A liberdade escapular torna a flexão excelente para saúde dos ombros.'],
    errosComuns: ['Afundar a lombar ou abrir os cotovelos a 90° em formato de "T".'],
  },

  // ===================== COSTAS (+7 -> 20 total) =====================
  {
    id: 'puxada-unilateral-polia',
    nomePt: 'Puxada Alta Unilateral na Polia',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso (Unilateral)',
    musculosSecundarios: ['Redondo Maior', 'Bíceps Braquial', 'Core'],
    equipamento: 'Polia Alta com Pegador Unilateral',
    gifUrl: `${CDN}lats/cable-one-arm-pulldown.gif`,
    explicacaoPratica:
      'Segure o pegador com uma mão, comece com o braço bem esticado lá em cima e incline minimamente o tronco para alinhar o ombro ao cabo. Abaixe o ombro e puxe o cotovelo em direção à cintura girando suavemente a palma para você no final, sentindo toda a lateral da dorsal contrair.',
    biomecanicaTecnica:
      'Puxada vertical unilateral no plano sagital/frontal: permite alinhar individualmente o úmero à linha de ação do latíssimo do dorso, maximizando o encurtamento e corrigindo assimetrias direita/esquerda.',
    instrucoesExecucao: [
      'Abaixe o ombro antes de iniciar a puxada com o braço.',
      'Leve o cotovelo em direção ao bolso lateral com pausa de 1s.',
      'Suba controlando até o alongamento completo da dorsal.',
    ],
    dicasPostura: ['Excelente para desenvolver conexão mente-músculo nas costas.'],
    errosComuns: ['Inclinar demais o corpo para o lado usando o peso corporal para puxar.'],
  },
  {
    id: 'pulldown-barra-polia',
    nomePt: 'Pulldown na Polia Alta com Barra',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso',
    musculosSecundarios: ['Redondo Maior', 'Tríceps (Cabeça Longa)', 'Core'],
    equipamento: 'Polia Alta com Barra Reta',
    gifUrl: `${CDN}lats/cable-straight-arm-pulldown.gif`,
    explicacaoPratica:
      'Segure a barra reta na largura dos ombros com os braços quase estendidos e tronco levemente inclinado com coluna neutra. Desça a barra em arco amplo até tocar a frente das coxas sem dobrar os cotovelos, apertando as costas embaixo, e suba devagar até sentir alongar bem.',
    biomecanicaTecnica:
      'Extensão pura glenoumeral monoarticular no plano sagital: recruta diretamente o latíssimo do dorso e redondo maior sob tensão constante do cabo, sem a limitação de fadiga do bíceps.',
    instrucoesExecucao: [
      'Core travado e cotovelos com microflexão fixa durante toda a série.',
      'Empurre a barra em arco até encostar nas coxas.',
      'Suba em 2–3 segundos mantendo os ombros longe das orelhas.',
    ],
    dicasPostura: ['Ótimo tanto para pré-ativar o dorsal quanto para finalizar o treino de costas.'],
    errosComuns: ['Dobrar os braços e empurrar a barra para baixo como se fosse tríceps pulley.'],
  },
  {
    id: 'remada-curvada-supinada',
    nomePt: 'Remada Curvada Supinada com Barra',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso (Porção Baixa)',
    musculosSecundarios: ['Bíceps Braquial', 'Romboides', 'Eretores da Espinha'],
    equipamento: 'Barra Livre',
    gifUrl: `${CDN}upper-back/barbell-reverse-grip-bent-over-row.gif`,
    explicacaoPratica:
      'Segure a barra com as palmas viradas para cima na largura dos ombros, incline o tronco a ~45° mantendo a coluna totalmente reta. Puxe a barra rente às coxas levando os cotovelos colados ao tronco até tocar a região baixa do abdômen e desça em controle.',
    biomecanicaTecnica:
      'Remada horizontal multiarticular com pegada supinada: mantém o úmero próximo ao tronco no plano sagital, aumentando o braço de momento para extensão glenoumeral do latíssimo do dorso e fortalecendo a alavanca do bíceps.',
    instrucoesExecucao: [
      'Mantenha bracing abdominal forte e coluna neutra o tempo todo.',
      'Puxe com cotovelos rentes às costelas até o abdômen.',
      'Controle toda a descida sem soltar os ombros.',
    ],
    dicasPostura: ['Pegada supinada facilita muito sentir a parte inferior da dorsal.'],
    errosComuns: ['Arredondar a lombar ou dar impulso subindo demais o tronco.'],
  },
  {
    id: 'remada-curvada-halteres',
    nomePt: 'Remada Curvada com Halteres',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso e Trapézio Médio',
    musculosSecundarios: ['Romboides', 'Deltoide Posterior', 'Lombar'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}upper-back/dumbbell-bent-over-row.gif`,
    explicacaoPratica:
      'Com um halter em cada mão, dobre levemente os joelhos e empurre o quadril para trás mantendo as costas retas. Puxe os dois halteres simultaneamente em direção à cintura fechando as escápulas no topo por 1 segundo e desça devagar sem arredondar a coluna.',
    biomecanicaTecnica:
      'Remada bilateral livre independente: realiza extensão glenoumeral e retração escapular (latíssimo do dorso, romboides e trapézio médio) com pegada neutra confortável para ombros e punhos.',
    instrucoesExecucao: [
      'Mantenha o tronco estável a ~45° durante toda a execução.',
      'Puxe os cotovelos para trás junto ao corpo e pause 1s no topo.',
      'Desça controladamente mantendo o peito firme.',
    ],
    dicasPostura: ['Permite ajustar livremente o ângulo das mãos para máximo conforto articular.'],
    errosComuns: ['Balançar o tronco para levantar os halteres.'],
  },
  {
    id: 'remada-baixa-aberta-polia',
    nomePt: 'Remada Baixa Aberta na Polia',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Trapézio Médio, Romboides e Posterior de Ombro',
    musculosSecundarios: ['Latíssimo do Dorso', 'Bíceps Braquial'],
    equipamento: 'Polia Baixa com Barra Aberta',
    gifUrl: `${CDN}upper-back/cable-seated-wide-grip-row.gif`,
    explicacaoPratica:
      'Use uma barra longa na polia baixa com pegada pronada mais aberta que os ombros. Com a coluna ereta, puxe a barra em direção à parte alta do abdômen/peito abrindo os cotovelos (~60° do tronco) e fechando bem o meio das costas, voltando devagar sem curvar a lombar.',
    biomecanicaTecnica:
      'Puxada horizontal aberta no plano transversal: prioriza abdução horizontal do ombro e retração escapular intensa, concentrando o recrutamento em trapézio médio, romboides, redondo menor e deltoide posterior.',
    instrucoesExecucao: [
      'Mantenha o peito erguido e ombros abaixados durante toda a puxada.',
      'Aperte bem as escápulas por 1 segundo ao trazer a barra.',
      'Retorne em controle sem balançar a lombar.',
    ],
    dicasPostura: ['Excelente complemento à remada com triângulo para construir densidade nas costas.'],
    errosComuns: ['Encolher os ombros ou deitar o tronco lá atrás para puxar carga excessiva.'],
  },
  {
    id: 'barra-fixa-livre',
    nomePt: 'Barra Fixa Livre (Pull-Up)',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Latíssimo do Dorso (Grande Dorsal)',
    musculosSecundarios: ['Redondo Maior', 'Trapézio Inferior', 'Bíceps', 'Core'],
    equipamento: 'Barra Fixa',
    gifUrl: `${CDN}lats/pull-up.gif`,
    explicacaoPratica:
      'Segure a barra com as palmas voltadas para frente pouco além da largura dos ombros, braços estendidos e corpo firme sem balançar. Abaixe os ombros primeiro e puxe o peito em direção à barra levando os cotovelos para baixo, descendo em 2–3 segundos até esticar completamente os braços.',
    biomecanicaTecnica:
      'Puxada vertical multiarticular em cadeia cinética fechada: executa adução glenoumeral (latíssimo do dorso e redondo maior), depressão escapular (trapézio inferior) e flexão de cotovelo (bíceps e braquial) com alta demanda de estabilidade do core.',
    instrucoesExecucao: [
      'Ative abdômen e glúteos para evitar balanços das pernas.',
      'Suba até o queixo ultrapassar a barra com peito aberto.',
      'Desça em amplitude completa sem despencar.',
    ],
    dicasPostura: ['Se ainda não fecha repetições livres, combine com Graviton ou excêntricas lentas.'],
    errosComuns: ['Fazer meias repetições sem descer os braços ou chutar as pernas para subir.'],
  },
  {
    id: 'levantamento-terra-barra',
    nomePt: 'Levantamento Terra Convencional (Deadlift)',
    grupoMuscular: 'Costas',
    musculoPrimario: 'Cadeia Posterior (Eretores, Glúteos e Isquiotibiais)',
    musculosSecundarios: ['Latíssimo do Dorso', 'Trapézio', 'Quadríceps', 'Antebraços'],
    equipamento: 'Barra Olímpica',
    gifUrl: `${CDN}glutes/barbell-deadlift.gif`,
    explicacaoPratica:
      'Aproxime as canelas bem perto da barra (barra alinhada sobre o meio do pé), segure firme por fora das pernas, abra o peito ativando as costas como se quisesse "amassar uma laranja nas axilas" e puxe o ar travando o abdômen. Empurre o chão com as pernas mantendo a barra colada às pernas até ficar totalmente em pé, sem jogar a lombar para trás.',
    biomecanicaTecnica:
      'Exercício multiarticular composto de extensão simultânea de quadril e joelho em cadeia fechada: recruta glúteo máximo, isquiotibiais e quadríceps dinamicamente, sob máxima estabilização isométrica dos eretores da espinha, latíssimo do dorso, trapézio e core.',
    instrucoesExecucao: [
      'Retire a folga da barra ("slack") antes de iniciar a tração.',
      'Mantenha a barra raspando em canelas e coxas do chão ao topo.',
      'Finalize ereto contraindo glúteos — nunca hiperestenda a coluna atrás.',
    ],
    dicasPostura: ['Coluna neutra é regra absoluta; reduza carga imediatamente se a lombar arredondar.'],
    errosComuns: ['Puxar a barra longe das canelas ou iniciar o movimento curvando as costas.'],
  },

  // ===================== PERNAS — QUADRÍCEPS (+5 -> 14 total) =====================
  {
    id: 'agachamento-frontal-barra',
    nomePt: 'Agachamento Frontal com Barra (Front Squat)',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps Femoral',
    musculosSecundarios: ['Glúteo Máximo', 'Core', 'Eretores Torácicos'],
    equipamento: 'Barra Livre e Rack',
    gifUrl: `${CDN}glutes/barbell-front-squat.gif`,
    explicacaoPratica:
      'Apoie a barra na frente dos ombros (com braços cruzados ou pegada limpa de dedos sob a barra) mantendo os cotovelos apontados bem altos para frente para a barra não rolar. Desça fundo mantendo o tronco bem ereto e os calcanhares colados no chão, subindo empurrando o solo com os cotovelos sempre altos.',
    biomecanicaTecnica:
      'Agachamento com carga anterior ao centro de massa: impõe postura mais vertical do tronco, aumentando a flexão de joelho e o braço de momento sobre o quadríceps enquanto reduz torque de cisalhamento lombar e fortalece extensores torácicos.',
    instrucoesExecucao: [
      'Cotovelos altos durante 100% da descida e subida.',
      'Desça em amplitude completa mantendo abdômen travado.',
      'Empurre pelo pé inteiro sem deixar os joelhos caírem para dentro.',
    ],
    dicasPostura: ['Pegada com braços cruzados é ótima se você tem pouca mobilidade de punho.'],
    errosComuns: ['Deixar os cotovelos caírem para baixo, fazendo a barra rolar para frente.'],
  },
  {
    id: 'agachamento-sumo-smith',
    nomePt: 'Agachamento Sumô no Smith',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Adutores, Quadríceps e Glúteos',
    musculosSecundarios: ['Core', 'Isquiotibiais'],
    equipamento: 'Máquina Smith',
    gifUrl: `${CDN}glutes/smith-sumo-squat.gif`,
    explicacaoPratica:
      'Afaste bem os pés além da largura dos ombros com as pontas apontadas para fora (~35°–45°). Desça mantendo o tronco mais ereto e empurrando os joelhos sempre na direção exata das pontas dos pés (nunca deixando os joelhos caírem para dentro), subindo apertando parte interna das coxas e glúteos.',
    biomecanicaTecnica:
      'Agachamento guiado em abdução e rotação externa de quadril: amplia expressivamente o recrutamento do adutor magno e glúteo máximo em conjunto com o quadríceps femoral.',
    instrucoesExecucao: [
      'Pés largos, pontas abertas e calcanhares firmes no solo.',
      'Desça controlando em 3 segundos até as coxas chegarem ao paralelo.',
      'Suba mantendo os joelhos abertos na linha dos pés.',
    ],
    dicasPostura: ['Excelente variação para fortalecer parte interna da coxa e glúteos.'],
    errosComuns: ['Joelhos fechando para dentro (valgo) durante a subida.'],
  },
  {
    id: 'agachamento-goblet',
    nomePt: 'Agachamento Goblet com Halter',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps e Glúteo Máximo',
    musculosSecundarios: ['Core', 'Adutores'],
    equipamento: 'Halter ou Kettlebell',
    gifUrl: `${CDN}quads/dumbbell-goblet-squat.gif`,
    explicacaoPratica:
      'Segure um halter verticalmente bem colado ao peito com os cotovelos apontados para baixo. Desça agachando fundo levando os cotovelos por dentro dos joelhos mantendo o peito alto e os calcanhares no chão, e suba empurrando o solo com força.',
    biomecanicaTecnica:
      'Agachamento com contrapeso frontal: facilita o equilíbrio do centro de massa, permitindo tronco verticalizado, excelente profundidade de flexão de joelho/quadril e recrutamento equilibrado de quadríceps, glúteos e core.',
    instrucoesExecucao: [
      'Mantenha o halter colado ao esterno durante toda a série.',
      'Desça em 2–3 segundos mantendo lombar neutra.',
      'Empurre o solo subindo de forma controlada.',
    ],
    dicasPostura: ['Ideal para aprender padrão perfeito de agachamento ou para séries metabólicas.'],
    errosComuns: ['Afastar o halter do peito ou arredondar a coluna no fundo.'],
  },
  {
    id: 'leg-press-45-unilateral',
    nomePt: 'Leg Press 45° Unilateral',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps e Glúteo Máximo (Unilateral)',
    musculosSecundarios: ['Adutores', 'Estabilizadores Pélvicos'],
    equipamento: 'Máquina Leg Press 45°',
    gifUrl: `${CDN}glutes/sled-45-degrees-one-leg-press.gif`,
    explicacaoPratica:
      'Apoie um pé firme no centro-baixo da plataforma e mantenha a outra perna descansando fora da trajetória com o quadril totalmente colado ao banco. Desça devagar controlando o alinhamento do joelho e empurre sem travar totalmente o joelho no topo — perfeito para igualar força entre as pernas.',
    biomecanicaTecnica:
      'Extensão unilateral de joelho e quadril em cadeia fechada inclinada: elimina compensação do membro dominante, corrige assimetrias musculares e exige controle pélvico isométrico contra rotação do quadril.',
    instrucoesExecucao: [
      'Comece com carga reduzida (menos da metade do bilateral) e foque em controle.',
      'Mantenha lombar e quadril 100% firmes no encosto.',
      'Execute o mesmo número de repetições começando pela perna mais fraca.',
    ],
    dicasPostura: ['Segure firme nas alças do banco para impedir o quadril de girar.'],
    errosComuns: ['Deixar o joelho oscilar para dentro na hora de empurrar.'],
  },
  {
    id: 'passada-caminhando',
    nomePt: 'Passada Caminhando (Walking Lunge)',
    grupoMuscular: 'Quadríceps',
    musculoPrimario: 'Quadríceps e Glúteo Máximo',
    musculosSecundarios: ['Isquiotibiais', 'Glúteo Médio', 'Core'],
    equipamento: 'Halteres ou Peso Corporal',
    gifUrl: `${CDN}glutes/walking-lunge.gif`,
    explicacaoPratica:
      'Caminhe dando passos firmes e espaçados na largura do quadril (nunca em linha única), descendo o joelho de trás em controle até quase tocar o chão. Empurre pelo calcanhar e meio do pé da frente para avançar para a próxima passada mantendo o tronco estável.',
    biomecanicaTecnica:
      'Locomoção multiarticular em extensão alternada de joelho e quadril: combina desaceleração excêntrica unilateral com propulsão concêntrica intensa de quadríceps e glúteo máximo, além de forte estabilização de glúteo médio.',
    instrucoesExecucao: [
      'Mantenha olhar à frente e abdômen ativado em cada passo.',
      'Evite bater o joelho de trás no chão.',
      'Controle o alinhamento do joelho da frente com a ponta do pé.',
    ],
    dicasPostura: ['Passos moderados destacam quadríceps; passos um pouco mais longos destacam glúteos.'],
    errosComuns: ['Tropeçar por alinhar um pé diretamente atrás do outro.'],
  },

  // ===================== PERNAS — POSTERIORES (+3 -> 7 total) =====================
  {
    id: 'flexora-vertical-unilateral',
    nomePt: 'Flexora Vertical em Pé (Unilateral)',
    grupoMuscular: 'Posteriores',
    musculoPrimario: 'Isquiotibiais (Unilateral)',
    musculosSecundarios: ['Gastrocnêmio', 'Glúteo Médio (Apoio)'],
    equipamento: 'Máquina Flexora Vertical / Unilateral',
    gifUrl: `${CDN}hamstrings/standing-single-leg-curl.gif`,
    explicacaoPratica:
      'Fique em pé apoiando bem a coxa e o tronco na almofada com o quadril firme. Flexione um joelho de cada vez levando o calcanhar em direção ao glúteo sem jogar o quadril para trás ou arquear a lombar, segure 1 segundo no pico e desça em 3 segundos.',
    biomecanicaTecnica:
      'Flexão unilateral isolada de joelho com quadril neutro: proporciona recrutamento focado dos isquiotibiais em encurtamento máximo, corrigindo assimetrias entre perna direita e esquerda.',
    instrucoesExecucao: [
      'Alinhe o eixo do joelho ao ponto de giro da máquina.',
      'Puxe com controle e pause 1s no topo da flexão.',
      'Estenda devagar sem soltar a carga de uma vez.',
    ],
    dicasPostura: ['Mantenha o abdômen contraído para travar a pelve durante a série.'],
    errosComuns: ['Usar embalo do tronco para erguer o peso nas últimas repetições.'],
  },
  {
    id: 'stiff-pernas-estendidas',
    nomePt: 'Stiff Clássico com Barra (Pernas Quase Estendidas)',
    grupoMuscular: 'Posteriores',
    musculoPrimario: 'Isquiotibiais (Alongamento Máximo)',
    musculosSecundarios: ['Glúteo Máximo', 'Eretores da Espinha'],
    equipamento: 'Barra Livre',
    gifUrl: `${CDN}hamstrings/barbell-straight-leg-deadlift.gif`,
    explicacaoPratica:
      'Com os joelhos quase retos (apenas destravados, sem hiperestender), segure a barra colada às pernas e empurre o quadril para trás mantendo a coluna totalmente reta. Desça até sentir um forte alongamento na parte de trás das coxas sem curvar as costas, e suba contraindo posteriores e glúteos.',
    biomecanicaTecnica:
      'Dobradiça de quadril com mínima flexão de joelho (~5°–10°): maximiza o estiramento distal e proximal dos isquiotibiais (semitendíneo, semimembranoso e cabeça longa do bíceps femoral) durante toda a fase excêntrica.',
    instrucoesExecucao: [
      'Barra sempre rente às pernas e escápulas firmes.',
      'Interrompa a descida no exato ponto onde o quadril para de ir para trás.',
      'Suba com controle sem arquear a lombar no topo.',
    ],
    dicasPostura: ['Nunca sacrifique a coluna reta só para encostar as anilhas no chão.'],
    errosComuns: ['Arredondar a coluna lombar ou afastar a barra das canelas.'],
  },
  {
    id: 'stiff-halteres',
    nomePt: 'Stiff com Halteres',
    grupoMuscular: 'Posteriores',
    musculoPrimario: 'Isquiotibiais',
    musculosSecundarios: ['Glúteo Máximo', 'Eretores da Espinha', 'Antebraços'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}glutes/dumbbell-stiff-leg-deadlift.gif`,
    explicacaoPratica:
      'Segure os halteres bem colados na frente das coxas com os ombros encaixados para trás. Empurre o bumbum para trás deslizando os halteres rente às pernas com os joelhos levemente destravados até sentir alongar bem a parte de trás da coxa, e suba contraindo posteriores e glúteos.',
    biomecanicaTecnica:
      'Extensão de quadril dominante no plano sagital com carga bilateral livre: gera grande tensão excêntrica em posição alongada dos isquiotibiais com ajuste confortável da linha dos ombros.',
    instrucoesExecucao: [
      'Desça em 3 segundos mantendo a coluna alinhada da cabeça ao quadril.',
      'Suba empurrando o quadril à frente sem jogar a lombar atrás.',
    ],
    dicasPostura: ['Mantenha o queixo neutro olhando para o chão à frente, não para o espelho lá em cima.'],
    errosComuns: ['Deixar os halteres balançarem longe das pernas ou curvar os ombros.'],
  },

  // ===================== PERNAS — GLÚTEOS (+3 -> 8 total) =====================
  {
    id: 'elevacao-pelvica-solo',
    nomePt: 'Elevação Pélvica no Solo (Glute Bridge)',
    grupoMuscular: 'Glúteos',
    musculoPrimario: 'Glúteo Máximo',
    musculosSecundarios: ['Isquiotibiais', 'Core'],
    equipamento: 'Barra ou Peso Corporal no Solo',
    gifUrl: `${CDN}glutes/barbell-glute-bridge.gif`,
    explicacaoPratica:
      'Deite de costas no colchonete com joelhos dobrados, pés firmes no chão e a barra acolchoada sobre o quadril. Empurre pelos calcanhares elevando o quadril até formar uma linha reta dos ombros aos joelhos, aperte forte os glúteos por 1–2 segundos mantendo as costelas fechadas e desça devagar.',
    biomecanicaTecnica:
      'Extensão de quadril em cadeia fechada com suporte dorsal no solo: foca diretamente o glúteo máximo no arco final de extensão com menor exigência de mobilidade e excelente segurança lombar.',
    instrucoesExecucao: [
      'Apoie os pés próximos o suficiente para as canelas ficarem verticais no topo.',
      'Contraia glúteos com leve retroversão pélvica por 1–2s.',
      'Desça controlando sem bater o quadril no chão.',
    ],
    dicasPostura: ['Excelente opção para treinar em casa ou para séries pesadas sem banco.'],
    errosComuns: ['Hiperestender a lombar jogando a barriga para o teto em vez de apertar o glúteo.'],
  },
  {
    id: 'terra-sumo-barra',
    nomePt: 'Levantamento Terra Sumô com Barra',
    grupoMuscular: 'Glúteos',
    musculoPrimario: 'Glúteo Máximo, Adutores e Quadríceps',
    musculosSecundarios: ['Isquiotibiais', 'Eretores da Espinha', 'Trapézio'],
    equipamento: 'Barra Olímpica',
    gifUrl: `${CDN}glutes/barbell-sumo-deadlift.gif`,
    explicacaoPratica:
      'Afaste bem os pés com pontas apontadas para fora (~40°), segure a barra por dentro dos joelhos com os braços retos e o tronco mais vertical. Abra os joelhos na direção dos pés, trave o abdômen e empurre o chão com as pernas subindo a barra colada ao corpo até travar os glúteos no topo.',
    biomecanicaTecnica:
      'Levantamento composto em abdução e rotação externa de quadril: reduz a inclinação do tronco e o torque lombar comparado ao terra convencional, elevando o recrutamento de glúteo máximo, adutores e quadríceps.',
    instrucoesExecucao: [
      'Mantenha quadris encaixados próximos à barra antes de iniciar a subida.',
      'Empurre o chão afastando os pés lateralmente ("rasgando o solo").',
      'Finalize ereto sem inclinar as costas para trás.',
    ],
    dicasPostura: ['Ótima escolha para quem tem fêmur longo ou busca maior ênfase em glúteos e adutores.'],
    errosComuns: ['Subir o quadril rápido demais antes da barra sair do solo.'],
  },
  {
    id: 'recuo-reverso-halteres',
    nomePt: 'Afundo Reverso / Recuo com Halteres',
    grupoMuscular: 'Glúteos',
    musculoPrimario: 'Glúteo Máximo e Quadríceps',
    musculosSecundarios: ['Isquiotibiais', 'Glúteo Médio', 'Core'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}glutes/dumbbell-rear-lunge.gif`,
    explicacaoPratica:
      'Em pé segurando os halteres, dê um passo firme para trás mantendo o peso quase inteiro na perna da frente e inclinando o tronco levemente à frente (~15° com coluna reta). Desça o joelho de trás em direção ao chão sentindo o glúteo da perna da frente alongar, e empurre pelo calcanhar da frente para voltar.',
    biomecanicaTecnica:
      'Padrão unilateral de extensão de quadril e joelho com recuo posterior: reduz forças de cisalhamento anterior no joelho em relação ao avanço frontal e enfatiza a extensão de quadril em amplitude alongada do glúteo máximo.',
    instrucoesExecucao: [
      'Mantenha a canela da frente quase vertical para priorizar o glúteo.',
      'Desça em 2–3 segundos mantendo equilíbrio lateral.',
      'Suba empurrando firme pelo pé da frente.',
    ],
    dicasPostura: ['Mais amigável para joelhos sensíveis do que o avanço para frente.'],
    errosComuns: ['Impulsionar a subida com o pé de trás em vez da perna de trabalho.'],
  },

  // ===================== PERNAS — PANTURRILHAS (+2 -> 5 total) =====================
  {
    id: 'panturrilha-smith',
    nomePt: 'Panturrilha em Pé no Smith',
    grupoMuscular: 'Panturrilhas',
    musculoPrimario: 'Gastrocnêmio',
    musculosSecundarios: ['Sóleo'],
    equipamento: 'Máquina Smith e Step',
    gifUrl: `${CDN}calves/smith-standing-leg-calf-raise.gif`,
    explicacaoPratica:
      'Coloque um step firme sob a barra do Smith, apoie apenas a parte da frente dos pés na borda com a barra no trapézio. Desça os calcanhares ao máximo pausando 2 segundos lá embaixo, e suba o mais alto possível apertando a panturrilha por 1 segundo.',
    biomecanicaTecnica:
      'Flexão plantar bilateral guiada com joelhos estendidos: recruta as cabeças medial e lateral do gastrocnêmio em alta amplitude sob trajetória segura e fácil progressão de anilhas.',
    instrucoesExecucao: [
      'Posicione o step bem estável antes de iniciar.',
      'Faça pausa de 2 segundos no ponto mais baixo e 1 segundo no topo.',
    ],
    dicasPostura: ['Mantenha o peso concentrado na base do dedão para ativação máxima.'],
    errosComuns: ['Quicar rápido embaixo ou dobrar os joelhos para ajudar a subir.'],
  },
  {
    id: 'panturrilha-burrinho',
    nomePt: 'Panturrilha Burrinho (Donkey Calf Máquina)',
    grupoMuscular: 'Panturrilhas',
    musculoPrimario: 'Gastrocnêmio (Alongamento Máximo)',
    musculosSecundarios: ['Sóleo'],
    equipamento: 'Máquina Donkey Calf',
    gifUrl: `${CDN}calves/lever-donkey-calf-raise.gif`,
    explicacaoPratica:
      'Apoie os antebraços no suporte à frente com o tronco inclinado e o quadril sob a almofada, mantendo os joelhos estendidos. Desça os calcanhares até o alongamento máximo por 2 segundos e suba o mais alto que conseguir contraindo forte no topo.',
    biomecanicaTecnica:
      'Flexão plantar com joelhos estendidos e quadril flexionado a ~90°: proporciona alto estiramento da cadeia posterior/gastrocnêmio sem carga axial na coluna vertebral.',
    instrucoesExecucao: [
      'Apoie firmemente a ponta dos pés e mantenha joelhos destravados.',
      'Pausa de 2s no alongamento inferior e subida explosiva controlada.',
    ],
    dicasPostura: ['Uma das variações clássicas mais eficazes para panturrilhas teimosas.'],
    errosComuns: ['Reduzir a amplitude por excesso de peso.'],
  },

  // ===================== OMBROS & TRAPÉZIO (+8 -> 18 total) =====================
  {
    id: 'desenvolvimento-arnold',
    nomePt: 'Desenvolvimento Arnold com Halteres',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Anterior e Medial',
    musculosSecundarios: ['Tríceps Braquial', 'Serrátil Anterior'],
    equipamento: 'Halteres e Banco 80°',
    gifUrl: `${CDN}delts/dumbbell-arnold-press.gif`,
    explicacaoPratica:
      'Comece sentado segurando os halteres na frente do rosto com as palmas viradas para você (como o topo de uma rosca bíceps). Conforme empurra os halteres para cima, abra os cotovelos e gire as palmas suavemente para frente até estender os braços acima da cabeça, revertendo o giro na descida.',
    biomecanicaTecnica:
      'Empurrada vertical multiarticular com rotação externa e abdução glenoumeral combinadas: amplia o tempo sob tensão e o recrutamento integrado das porções clavicular (anterior) e acromial (medial) do deltoide junto ao tríceps.',
    instrucoesExecucao: [
      'Mantenha lombar firme no encosto e abdômen contraído.',
      'Faça o giro de forma fluida durante toda a subida e descida.',
      'Não bata os halteres no topo nem perca o controle embaixo.',
    ],
    dicasPostura: ['Use carga moderada — o maior tempo sob tensão torna o estímulo bem intenso.'],
    errosComuns: ['Arquear a lombar ou fazer o giro de forma brusca.'],
  },
  {
    id: 'desenvolvimento-polia',
    nomePt: 'Desenvolvimento na Polia',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Anterior e Medial',
    musculosSecundarios: ['Tríceps Braquial', 'Core'],
    equipamento: 'Polia Baixa / Cross Over',
    gifUrl: `${CDN}delts/cable-shoulder-press.gif`,
    explicacaoPratica:
      'Posicione as polias baixas atrás ou ao lado, segure as alças na altura dos ombros com os cotovelos apontados levemente para frente e firme o abdômen. Empurre para cima de forma contínua aproveitando a resistência constante dos cabos e controle toda a descida até a altura das orelhas.',
    biomecanicaTecnica:
      'Empurrada vertical sob resistência vetorial contínua do cabo: mantém tensão elevada no deltoide anterior e medial durante todo o arco, especialmente no trecho inicial onde pesos livres apresentam menor alavanca.',
    instrucoesExecucao: [
      'Tronco estável e costelas fechadas sem inclinar para trás.',
      'Empurre controlado sem travar os cotovelos no topo.',
    ],
    dicasPostura: ['Ótima variação para variar o estímulo mecânico nos ombros.'],
    errosComuns: ['Deixar os cabos puxarem os cotovelos muito para trás na descida.'],
  },
  {
    id: 'elevacao-lateral-sentado',
    nomePt: 'Elevação Lateral Sentado com Halteres',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Lateral (Medial)',
    musculosSecundarios: ['Supraespinhal', 'Trapézio Superior'],
    equipamento: 'Halteres e Banco',
    gifUrl: `${CDN}delts/dumbbell-seated-lateral-raise.gif`,
    explicacaoPratica:
      'Sente-se na ponta do banco com a coluna reta — ficar sentado tira o impulso das pernas e do quadril! Eleve os halteres para os lados (levemente à frente da linha do corpo) conduzindo pelos cotovelos até a altura dos ombros, e desça devagar em 3 segundos.',
    biomecanicaTecnica:
      'Abdução glenoumeral estrita no plano escapular em posição sentada: neutraliza compensações de membros inferiores e quadril, isolando ao máximo a porção acromial do deltoide.',
    instrucoesExecucao: [
      'Ombros relaxados e abaixados antes de iniciar cada repetição.',
      'Suba até 90° de abdução sem balançar o tronco.',
      'Desça em 3 segundos controlados.',
    ],
    dicasPostura: ['Normalmente exige um pouco menos de carga que em pé por ser mais estrito.'],
    errosComuns: ['Jogar o tronco para frente e para trás para impulsionar os halteres.'],
  },
  {
    id: 'elevacao-frontal-barra',
    nomePt: 'Elevação Frontal com Barra',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Anterior',
    musculosSecundarios: ['Peitoral Superior', 'Trapézio'],
    equipamento: 'Barra Reta ou W',
    gifUrl: `${CDN}delts/barbell-front-raise.gif`,
    explicacaoPratica:
      'Segure a barra na largura dos ombros com as palmas voltadas para baixo, abdômen e glúteos travados. Eleve a barra à frente do corpo com os braços quase estendidos até a altura dos ombros e desça devagar sem balançar a lombar.',
    biomecanicaTecnica:
      'Flexão bilateral glenoumeral no plano sagital: recruta prioritariamente a porção clavicular do deltoide com estabilização isométrica de core contra extensão lombar.',
    instrucoesExecucao: [
      'Mantenha leve flexão fixa nos cotovelos.',
      'Suba até a linha dos olhos/ombros e controle a descida em 2–3s.',
    ],
    dicasPostura: ['Prefira a barra W se sentir desconforto nos punhos.'],
    errosComuns: ['Usar impulso de quadril para levantar a barra acima da cabeça.'],
  },
  {
    id: 'elevacao-frontal-corda',
    nomePt: 'Elevação Frontal na Polia com Corda',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Anterior',
    musculosSecundarios: ['Peitoral Superior', 'Serrátil Anterior'],
    equipamento: 'Polia Baixa com Corda',
    gifUrl: `${CDN}delts/cable-front-raise.gif`,
    explicacaoPratica:
      'Fique de costas para a polia baixa passando a corda entre as pernas (ou de lado com pegador), segure em pegada neutra (polegares para cima) e eleve os braços à frente até a linha dos ombros mantendo o tronco firme e descendo devagar sob tensão constante.',
    biomecanicaTecnica:
      'Flexão glenoumeral em pegada neutra sob resistência constante do cabo: garante pico de tensão desde o início da amplitude no deltoide anterior com maior espaço subacromial.',
    instrucoesExecucao: [
      'Tronco ereto, abdômen contraído e ombros encaixados.',
      'Suba até a altura dos ombros e segure 1 segundo.',
      'Desça em 2–3 segundos sem deixar as placas baterem.',
    ],
    dicasPostura: ['Pegada neutra na corda é extremamente segura para a articulação do ombro.'],
    errosComuns: ['Inclinar o tronco para trás na hora de subir o cabo.'],
  },
  {
    id: 'crucifixo-inverso-halteres',
    nomePt: 'Crucifixo Inverso Curvado com Halteres',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Posterior',
    musculosSecundarios: ['Romboides', 'Trapézio Médio', 'Infraespinhal'],
    equipamento: 'Halteres',
    gifUrl: `${CDN}delts/dumbbell-rear-fly.gif`,
    explicacaoPratica:
      'Incline o tronco bem à frente com a coluna reta (ou apoie o peito em um banco inclinado) deixando os braços pendurados com leve dobra nos cotovelos. Abra os braços para fora em arco pensando em empurrar os halteres para longe nas laterais até a linha das costas, sem dar tranco, e desça devagar.',
    biomecanicaTecnica:
      'Abdução horizontal glenoumeral no plano transversal em peso livre: recruta intensamente o deltoide posterior (porção espinal) e os rotadores externos/retratores escapulares.',
    instrucoesExecucao: [
      'Mantenha ombros longe das orelhas e coluna neutra.',
      'Abra controladamente até alinhar os braços ao tronco.',
      'Desça em 2–3 segundos sem balançar os halteres.',
    ],
    dicasPostura: ['Fazer apoiado no banco inclinado elimina totalmente o balanço lombar.'],
    errosComuns: ['Usar peso alto demais e puxar dobrando os cotovelos como remada.'],
  },
  {
    id: 'encolhimento-barra',
    nomePt: 'Encolhimento de Ombros com Barra',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Trapézio Superior',
    musculosSecundarios: ['Levantador da Escápula', 'Antebraços'],
    equipamento: 'Barra Livre ou Smith',
    gifUrl: `${CDN}traps/barbell-shrug.gif`,
    explicacaoPratica:
      'Segure a barra na frente das coxas com os braços estendidos e postura reta. Eleve os ombros verticalmente em direção às orelhas, segure 1 segundo apertando bem o trapézio no topo e desça completamente até alongar — sem dobrar os braços nem girar os ombros.',
    biomecanicaTecnica:
      'Elevação escapular bilateral no plano frontal com alta sobrecarga axial: trabalha fibras superiores do trapézio e levantador da escápula com forte isometria de preensão manual.',
    instrucoesExecucao: [
      'Olhar horizontal — não abaixe nem projete a cabeça para frente.',
      'Suba reto, pause 1s no topo e desça em amplitude completa.',
    ],
    dicasPostura: ['Straps podem ajudar em cargas pesadas se o antebraço fadigar antes do trapézio.'],
    errosComuns: ['Girar os ombros em círculos ou flexionar os cotovelos.'],
  },
  {
    id: 'remada-alta-barra',
    nomePt: 'Remada Alta com Barra (Pegada Aberta)',
    grupoMuscular: 'Ombros',
    musculoPrimario: 'Deltoide Lateral e Trapézio Superior',
    musculosSecundarios: ['Deltoide Anterior', 'Bíceps Braquial'],
    equipamento: 'Barra Livre ou Barra W',
    gifUrl: `${CDN}delts/barbell-upright-row.gif`,
    explicacaoPratica:
      'Segure a barra um pouco mais aberta que a largura dos ombros (evite pegada muito fechada, que espreme o ombro!). Puxe a barra rente ao corpo conduzindo pelos cotovelos até a altura do peito/ombros — mantendo os cotovelos sempre na linha ou ligeiramente acima dos punhos — e desça devagar.',
    biomecanicaTecnica:
      'Movimento multiarticular de abdução glenoumeral no plano frontal/escapular acoplada à flexão de cotovelo e elevação escapular: recruta fortemente deltoide medial e trapézio superior.',
    instrucoesExecucao: [
      'Pegada na largura dos ombros ou ligeiramente aberta protege o espaço subacromial.',
      'Suba até a altura do peitoral superior (não precisa puxar até o queixo).',
      'Desça controlando em 2–3 segundos.',
    ],
    dicasPostura: ['Se sentir qualquer pinçamento no ombro, prefira a polia com corda ou halteres.'],
    errosComuns: ['Pegada muito fechada subindo os punhos acima da linha dos cotovelos.'],
  },

  // ===================== BÍCEPS & ANTEBRAÇO (+8 -> 16 total) =====================
  {
    id: 'rosca-direta-barra-reta',
    nomePt: 'Rosca Direta com Barra Reta',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial (Cabeças Longa e Curta)',
    musculosSecundarios: ['Braquial', 'Braquiorradial'],
    equipamento: 'Barra Reta',
    gifUrl: `${CDN}biceps/barbell-curl.gif`,
    explicacaoPratica:
      'Segure a barra reta na largura dos ombros com as palmas totalmente viradas para cima e trave os cotovelos ao lado do corpo. Suba a barra dobrando apenas os cotovelos até a contração máxima do bíceps sem jogar as costas para trás, e desça devagar em 3 segundos.',
    biomecanicaTecnica:
      'Flexão bilateral de cotovelo em supinação completa no plano sagital: maximiza o recrutamento simultâneo das cabeças longa e curta do bíceps braquial com alta capacidade de progressão de carga.',
    instrucoesExecucao: [
      'Glúteos e abdômen contraídos para eliminar balanço lombar.',
      'Cotovelos fixos ao lado das costelas durante toda a execução.',
      'Controle excêntrico de 3 segundos até estender quase completamente.',
    ],
    dicasPostura: ['Se sentir incômodo nos punhos com barra reta, substitua pela barra W.'],
    errosComuns: ['Arremessar a barra usando impulso de lombar e ombros.'],
  },
  {
    id: 'rosca-scott-barra-w',
    nomePt: 'Rosca Scott com Barra W',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial e Braquial',
    musculosSecundarios: ['Braquiorradial'],
    equipamento: 'Banco Scott e Barra W',
    gifUrl: `${CDN}biceps/ez-barbell-close-grip-preacher-curl.gif`,
    explicacaoPratica:
      'Encaixe bem as axilas no topo do banco Scott com toda a parte traseira dos braços apoiada. Suba a barra W controladamente sem tirar os cotovelos do estofado e desça devagar parando um pouquinho antes de travar totalmente os cotovelos embaixo para proteger o tendão.',
    biomecanicaTecnica:
      'Flexão de cotovelo em peso livre com ombro flexionado a ~45°: impõe pico máximo de torque na porção alongada do bíceps braquial e braquial, impedindo compensação do tronco.',
    instrucoesExecucao: [
      'Mantenha punhos firmes alinhados ao antebraço.',
      'Suba até contração limpa (evite levar a barra acima do ponto onde a tensão zera).',
      'Desça em 3 segundos com controle absoluto no fundo.',
    ],
    dicasPostura: ['Excelente para gerar hipertrofia mediada por alongamento no bíceps.'],
    errosComuns: ['Soltar a barra rápido no final da descida ou levantar o quadril do banco.'],
  },
  {
    id: 'rosca-scott-halteres',
    nomePt: 'Rosca Scott Unilateral com Halter',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial (Unilateral)',
    musculosSecundarios: ['Braquial', 'Braquiorradial'],
    equipamento: 'Banco Scott e Halter',
    gifUrl: `${CDN}biceps/dumbbell-preacher-curl.gif`,
    explicacaoPratica:
      'Apoie um braço de cada vez totalmente encostado no banco Scott com a palma virada para cima. Flexione o cotovelo subindo o halter até contrair firme o bíceps e desça devagar mantendo controle total no fundo sem estender bruscamente o braço.',
    biomecanicaTecnica:
      'Flexão unilateral isolada de cotovelo com suporte umeral em flexão: maximiza foco neural, corrige assimetrias entre braço direito e esquerdo e concentra tensão na fase alongada.',
    instrucoesExecucao: [
      'Estabilize o ombro firme contra o encosto sem girar o tronco.',
      'Desça em 3 segundos controlando cada centímetro.',
    ],
    dicasPostura: ['Comece sempre pelo braço menos forte para igualar o volume.'],
    errosComuns: ['Girar o tronco para o lado para tentar subir o halter.'],
  },
  {
    id: 'rosca-concentrada-halter',
    nomePt: 'Rosca Concentrada com Halter',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial (Pico de Contração)',
    musculosSecundarios: ['Braquial'],
    equipamento: 'Halter e Banco',
    gifUrl: `${CDN}biceps/dumbbell-concentration-curl.gif`,
    explicacaoPratica:
      'Sente-se no banco com as pernas afastadas e encoste a parte de trás do braço (acima do cotovelo) na parte interna da coxa — a coxa serve de trava para o braço não balançar. Suba o halter girando levemente o dedo mindinho para cima no topo, segure 1 segundo e desça devagar.',
    biomecanicaTecnica:
      'Flexão unilateral de cotovelo com estabilização mecânica do úmero em flexão e supinação plena: reduz quase a zero o recrutamento auxiliar do deltoide anterior, produzindo altíssima ativação eletromiográfica do bíceps.',
    instrucoesExecucao: [
      'Braço travado contra a face interna da coxa durante toda a série.',
      'Suba com controle, segure 1s no pico e desça em 3 segundos.',
    ],
    dicasPostura: ['Mantenha o ombro relaxado e focado apenas na contração do bíceps.'],
    errosComuns: ['Levantar o ombro ou mover a coxa para dar embalo ao halter.'],
  },
  {
    id: 'rosca-spider-barra-w',
    nomePt: 'Rosca Spider no Banco Inclinado (Barra W)',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Bíceps Braquial (Cabeça Curta / Pico)',
    musculosSecundarios: ['Braquial'],
    equipamento: 'Banco 45° e Barra W',
    gifUrl: `${CDN}biceps/ez-barbell-spider-curl.gif`,
    explicacaoPratica:
      'Deite de barriga para baixo apoiando o peito no banco inclinado a 45° e deixe os braços pendurados retos para baixo. Flexione os cotovelos subindo a barra W sem puxar os cotovelos para trás, aperte forte o bíceps por 1 segundo lá em cima e desça devagar.',
    biomecanicaTecnica:
      'Flexão de cotovelo com ombro à frente da linha do tronco: desloca o pico máximo de torque gravitacional para a posição encurtada do bíceps braquial, complementando perfeitamente a rosca inclinada.',
    instrucoesExecucao: [
      'Peito apoiado no banco e braços pendurados verticalmente.',
      'Segure 1 segundo no pico da contração e desça em 3 segundos.',
    ],
    dicasPostura: ['Impossível roubar com a lombar — foco 100% no bíceps.'],
    errosComuns: ['Puxar os cotovelos para trás junto ao corpo perdendo o isolamento.'],
  },
  {
    id: 'rosca-inversa-barra',
    nomePt: 'Rosca Inversa com Barra (Antebraço & Braquiorradial)',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Braquiorradial e Extensores do Antebraço',
    musculosSecundarios: ['Braquial', 'Bíceps Braquial'],
    equipamento: 'Barra Reta ou W',
    gifUrl: `${CDN}biceps/barbell-reverse-curl.gif`,
    explicacaoPratica:
      'Segure a barra com as palmas viradas para baixo (pegada pronada) e cole os cotovelos ao lado do corpo. Suba a barra mantendo os punhos firmes e retos (sem deixar os punhos dobrarem para baixo) até a altura do peito e desça devagar sentindo trabalhar forte o topo do antebraço.',
    biomecanicaTecnica:
      'Flexão de cotovelo em pronação radioulnar completa: reduz a alavanca mecânica do bíceps braquial e transfere o protagonismo ao braquiorradial, braquial e extensores de punho.',
    instrucoesExecucao: [
      'Mantenha punhos retos e firmes durante toda a execução.',
      'Suba controladamente e desça em 2–3 segundos.',
    ],
    dicasPostura: ['Use a barra W se preferir menor estresse no punho.'],
    errosComuns: ['Dobrar os punhos para baixo ou usar carga pesada demais balançando o corpo.'],
  },
  {
    id: 'rosca-punho-barra',
    nomePt: 'Rosca Punho com Barra (Flexores do Antebraço)',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Flexores do Punho e Antebraço',
    musculosSecundarios: ['Flexores dos Dedos'],
    equipamento: 'Barra e Banco',
    gifUrl: `${CDN}forearms/barbell-wrist-curl.gif`,
    explicacaoPratica:
      'Apoie os antebraços sobre o banco (ou sobre as coxas) com as palmas viradas para cima e as mãos livres passando um pouco da borda. Deixe a barra descer devagar abrindo levemente os punhos e enrole os punhos para cima contraindo a parte interna do antebraço.',
    biomecanicaTecnica:
      'Flexão monoarticular do punho no plano sagital: isola os músculos flexores radiais e ulnares do carpo e flexores dos dedos, fortalecendo a pegada para remadas, puxadas e levantamento terra.',
    instrucoesExecucao: [
      'Antebraços totalmente apoiados e parados durante a série.',
      'Execute amplitude completa de extensão e flexão do punho em ritmo controlado.',
    ],
    dicasPostura: ['Séries de 15 a 20 repetições controladas dão excelente resposta nos antebraços.'],
    errosComuns: ['Levantar os antebraços do apoio ou acelerar demais o movimento.'],
  },
  {
    id: 'rosca-punho-inversa',
    nomePt: 'Rosca Punho Inversa com Barra',
    grupoMuscular: 'Bíceps',
    musculoPrimario: 'Extensores do Punho e Antebraço',
    musculosSecundarios: ['Braquiorradial'],
    equipamento: 'Barra e Banco',
    gifUrl: `${CDN}forearms/barbell-reverse-wrist-curl.gif`,
    explicacaoPratica:
      'Apoie os antebraços no banco com as palmas viradas para baixo e as mãos livres além da borda. Eleve as costas das mãos para cima dobrando apenas os punhos, segure 1 segundo no topo e desça devagar controlando o peso.',
    biomecanicaTecnica:
      'Extensão monoarticular do punho no plano sagital: fortalece os extensores radiais e ulnar do carpo, equilibrando a musculatura do antebraço e prevenindo epicondilites laterais.',
    instrucoesExecucao: [
      'Use carga leve e priorize controle total do punho.',
      'Suba até a extensão completa e desça em 2 segundos.',
    ],
    dicasPostura: ['Ótimo exercício preventivo para saúde dos cotovelos e punhos.'],
    errosComuns: ['Usar carga excessiva e perder a amplitude de movimento.'],
  },

  // ===================== TRÍCEPS (+8 -> 15 total) =====================
  {
    id: 'triceps-pulley-barra-v',
    nomePt: 'Tríceps Pulley Barra V',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial (Cabeças Lateral e Medial)',
    musculosSecundarios: ['Ancôneo'],
    equipamento: 'Polia Alta com Barra V',
    gifUrl: `${CDN}triceps/cable-triceps-pushdown-v-bar.gif`,
    explicacaoPratica:
      'Segure a barra V em pegada semipronada natural, incline minimamente o tronco e cole os cotovelos ao lado das costelas. Empurre a barra até estender totalmente os braços apertando firme o tríceps no final e suba devagar até passar um pouco dos 90° sem deixar os cotovelos andarem à frente.',
    biomecanicaTecnica:
      'Extensão bilateral de cotovelo com antebraço em ângulo anatômico intermediário: oferece excelente estabilidade para progressão de carga nas cabeças lateral e medial do tríceps com menor estresse ulnar nos punhos.',
    instrucoesExecucao: [
      'Ombros abaixados e cotovelos fixos junto ao tronco.',
      'Estenda completamente com 1s de contração e controle o retorno em 2–3s.',
    ],
    dicasPostura: ['A angulação em V costuma ser mais confortável para cargas mais altas que a barra reta.'],
    errosComuns: ['Jogar o corpo sobre a barra ou abrir os cotovelos lateralmente.'],
  },
  {
    id: 'triceps-testa-halteres',
    nomePt: 'Tríceps Testa com Halteres',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial (Cabeça Longa e Medial)',
    musculosSecundarios: ['Ancôneo'],
    equipamento: 'Halteres e Banco Reto',
    gifUrl: `${CDN}triceps/dumbbell-lying-triceps-extension.gif`,
    explicacaoPratica:
      'Deite no banco reto segurando os halteres com as palmas viradas uma para a outra e os braços levemente inclinados para trás. Dobre os cotovelos descendo os halteres ao lado das orelhas até sentir alongar bem o tríceps, e estique os cotovelos de volta sem deixar os braços abrirem para fora.',
    biomecanicaTecnica:
      'Extensão bilateral independente de cotovelo em pegada neutra com ombro flexionado: reduz o torque em valgo no cotovelo, aumenta o conforto articular e trabalha intensamente a cabeça longa em alongamento.',
    instrucoesExecucao: [
      'Mantenha os cotovelos apontados para o teto/levemente atrás.',
      'Desça em 3 segundos até o lado das orelhas/ombros e estenda firme.',
    ],
    dicasPostura: ['Excelente alternativa se o tríceps testa com barra incomoda seus cotovelos.'],
    errosComuns: ['Abrir os cotovelos demais ou bater os halteres no topo.'],
  },
  {
    id: 'triceps-frances-halter',
    nomePt: 'Tríceps Francês Sentado com Halter',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial (Cabeça Longa)',
    musculosSecundarios: ['Cabeça Medial e Lateral'],
    equipamento: 'Halter e Banco',
    gifUrl: `${CDN}triceps/dumbbell-seated-triceps-extension.gif`,
    explicacaoPratica:
      'Sente-se firme com a coluna reta e segure um halter pelas duas mãos acima da cabeça. Dobre os cotovelos descendo o halter bem atrás da nuca até sentir o tríceps alongar completamente — mantendo os cotovelos fechados apontando para cima — e estenda os braços de volta sem arquear a lombar.',
    biomecanicaTecnica:
      'Extensão de cotovelo com flexão máxima do ombro (~160°–175°): gera alongamento profundo da cabeça longa biarticular do tríceps braquial, promovendo elevado estímulo hipertrófico.',
    instrucoesExecucao: [
      'Abdômen contraído para proteger a coluna lombar.',
      'Desça em 3 segundos atrás da cabeça e estenda com controle.',
    ],
    dicasPostura: ['Encostar em banco com encosto curto dá firmeza sem atrapalhar o trajeto do halter.'],
    errosComuns: ['Deixar os cotovelos abrirem totalmente para os lados ou empurrar a cabeça para frente.'],
  },
  {
    id: 'triceps-frances-unilateral',
    nomePt: 'Tríceps Francês Unilateral na Polia',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial (Cabeça Longa Unilateral)',
    musculosSecundarios: ['Cabeça Medial e Lateral'],
    equipamento: 'Polia Baixa/Média Unilateral',
    gifUrl: `${CDN}triceps/cable-standing-one-arm-triceps-extension.gif`,
    explicacaoPratica:
      'De costas para a polia, eleve um braço acima da cabeça segurando o cabo. Dobre o cotovelo atrás da cabeça deixando o cabo alongar ao máximo o tríceps e estenda o braço para cima e ligeiramente à frente sem mover o ombro.',
    biomecanicaTecnica:
      'Extensão unilateral acima da cabeça sob tensão constante do cabo: combina alongamento da cabeça longa com alinhamento individual do cotovelo e correção de assimetrias.',
    instrucoesExecucao: [
      'Core travado e cotovelo estável próximo à cabeça.',
      'Estenda completamente com controle e retorne em 2–3 segundos.',
    ],
    dicasPostura: ['A mão livre pode apoiar levemente na cintura ou na máquina para estabilidade.'],
    errosComuns: ['Girar o tronco ou perder o alinhamento do braço ao estender.'],
  },
  {
    id: 'triceps-coice-polia',
    nomePt: 'Tríceps Coice na Polia (Kickback Cabo)',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial (Cabeça Longa e Lateral)',
    musculosSecundarios: ['Deltoide Posterior (Estabilizador)'],
    equipamento: 'Polia Baixa/Média Unilateral',
    gifUrl: `${CDN}triceps/cable-kickback.gif`,
    explicacaoPratica:
      'Incline o tronco à frente com a coluna reta, segure o cabo e fixe o cotovelo alto colado ao lado das costas (braço paralelo ao chão). Sem baixar o cotovelo, estique totalmente o braço para trás contraindo forte o tríceps por 1 segundo e volte controlando até ~90°.',
    biomecanicaTecnica:
      'Extensão unilateral de cotovelo com ombro em extensão ativa sob resistência constante: diferente do halter (que perde tensão no início), o cabo mantém torque contínuo e produz pico máximo de encurtamento na cabeça longa do tríceps.',
    instrucoesExecucao: [
      'Mantenha o braço paralelo ao chão durante 100% do movimento.',
      'Estenda completamente atrás com 1s de pausa isométrica.',
    ],
    dicasPostura: ['Muito superior ao coice com halter por manter tensão em todo o arco.'],
    errosComuns: ['Balançar o ombro para trás e para frente em vez de mover apenas o antebraço.'],
  },
  {
    id: 'triceps-coice-halter',
    nomePt: 'Tríceps Coice com Halter',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial (Pico Encurtado)',
    musculosSecundarios: ['Ancôneo', 'Deltoide Posterior'],
    equipamento: 'Halter e Banco',
    gifUrl: `${CDN}triceps/dumbbell-kickback.gif`,
    explicacaoPratica:
      'Apoie uma mão e joelho no banco com as costas retas e levante o cotovelo do outro braço até alinhá-lo ao lado das costas. Mantendo esse cotovelo totalmente imóvel lá em cima, estenda o antebraço para trás até esticar completamente o braço, segure 1 segundo e volte até 90°.',
    biomecanicaTecnica:
      'Extensão de cotovelo com extensão estática do ombro em peso livre: gera pico máximo de torque gravitacional exatamente na extensão completa do cotovelo (posição encurtada máxima do tríceps).',
    instrucoesExecucao: [
      'Use carga leve/moderada que permita segurar 1 segundo totalmente estendido atrás.',
      'Evite balançar o halter para frente além de 90°.',
    ],
    dicasPostura: ['Concentre-se em manter o cotovelo alto e travado ao lado do tronco.'],
    errosComuns: ['Baixar o cotovelo e balançar o halter usando embalo.'],
  },
  {
    id: 'triceps-mergulho-banco',
    nomePt: 'Tríceps Mergulho no Banco (Bench Dip)',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial',
    musculosSecundarios: ['Deltoide Anterior', 'Peitoral Inferior'],
    equipamento: 'Banco Reto / Peso Corporal',
    gifUrl: `${CDN}triceps/bench-dip-knees-bent.gif`,
    explicacaoPratica:
      'Apoie as mãos na borda do banco com os dedos apontando para frente, mantenha o quadril bem próximo ao banco e os ombros encaixados para trás (não deixe os ombros subirem para as orelhas). Desça devagar até os braços formarem ~90° e empurre de volta estendendo os cotovelos.',
    biomecanicaTecnica:
      'Extensão de cotovelo em cadeia cinética fechada com extensão glenoumeral: recruta globalmente o tríceps braquial com participação auxiliar do deltoide anterior e peitoral.',
    instrucoesExecucao: [
      'Mantenha as costas raspando próximo à borda do banco.',
      'Pare em ~90° de flexão para proteger a cápsula anterior do ombro.',
      'Empurre com controle sem travar violentamente os cotovelos.',
    ],
    dicasPostura: ['Com joelhos dobrados é mais leve; com pernas esticadas aumenta a intensidade.'],
    errosComuns: ['Afastar demais o quadril do banco ou descer fundo demais forçando os ombros.'],
  },
  {
    id: 'supino-fechado-barra',
    nomePt: 'Supino Fechado com Barra (Foco Tríceps)',
    grupoMuscular: 'Tríceps',
    musculoPrimario: 'Tríceps Braquial (Alta Sobrecarga)',
    musculosSecundarios: ['Peitoral Maior', 'Deltoide Anterior'],
    equipamento: 'Barra Livre e Banco Reto',
    gifUrl: `${CDN}triceps/barbell-close-grip-bench-press.gif`,
    explicacaoPratica:
      'Deite no banco reto e segure a barra na largura exata dos ombros (não precisa juntar as mãos totalmente, pois isso machuca os punhos!). Desça a barra controladamente mantendo os cotovelos bem fechados junto às costelas até a linha baixa do peito e empurre forte estendendo os tríceps.',
    biomecanicaTecnica:
      'Empurrada horizontal multiarticular no plano sagital: reduz a abdução horizontal e maximiza a amplitude de flexão/extensão do cotovelo, tornando-se um dos exercícios com maior potencial de sobrecarga absoluta para o tríceps braquial.',
    instrucoesExecucao: [
      'Pegada na largura dos ombros com punhos firmes e escápulas no banco.',
      'Cotovelos rentes ao tronco durante toda a descida e subida.',
      'Empurre com potência controlando a fase excêntrica em 2–3s.',
    ],
    dicasPostura: ['Ótimo exercício principal de força para tríceps.'],
    errosComuns: ['Juntar demais as mãos na barra gerando dor nos punhos ou abrir os cotovelos.'],
  },

  // ===================== ABDÔMEN & CORE (+9 -> 14 total) =====================
  {
    id: 'abdominal-declinado',
    nomePt: 'Abdominal Supra no Banco Declinado',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Reto Abdominal',
    musculosSecundarios: ['Oblíquos', 'Flexores do Quadril'],
    equipamento: 'Banco Declinado',
    gifUrl: `${CDN}abs/decline-crunch.gif`,
    explicacaoPratica:
      'Prenda os pés no apoio superior do banco declinado, apoie as mãos cruzadas no peito e desça controladamente até a lombar aproximar do banco sem relaxar o abdômen. Solte o ar enrolando o tronco para frente aproximando as costelas do quadril e segure 1 segundo antes de descer devagar.',
    biomecanicaTecnica:
      'Flexão espinhal no plano sagital com maior vetor gravitacional resistente: intensifica a carga mecânica sobre o reto abdominal com possibilidade de segurar anilha ao peito para sobrecarga progressiva.',
    instrucoesExecucao: [
      'Mantenha o queixo afastado do peito (não puxe o pescoço).',
      'Enrole a coluna na subida soltando o ar e controle a descida em 3s.',
    ],
    dicasPostura: ['Controle lento na descida multiplica a ativação abdominal.'],
    errosComuns: ['Despencar de costas no banco ou subir com o tronco reto usando só o quadril.'],
  },
  {
    id: 'abdominal-infra-solo',
    nomePt: 'Abdominal Infra Deitado (Elevação de Pernas)',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Reto Abdominal (Porção Inferior)',
    musculosSecundarios: ['Flexores do Quadril', 'Transverso Abdominal'],
    equipamento: 'Banco Reto ou Colchonete',
    gifUrl: `${CDN}abs/lying-leg-raise-flat-bench.gif`,
    explicacaoPratica:
      'Deite de costas colando a lombar firme no banco/chão (não deixe abrir um vão nas costas!). Eleve as pernas juntas e, lá no topo, tire levemente o bumbum do apoio enrolando o quadril em direção ao peito; desça devagar só até o ponto onde você consegue manter a lombar colada.',
    biomecanicaTecnica:
      'Flexão de quadril associada à retroversão pélvica ativa: a estabilização antiextensão na descida e o enrolamento pélvico superior recrutam intensamente a região infraumbilical do reto abdominal e o transverso.',
    instrucoesExecucao: [
      'Lombar pressionada contra o apoio durante toda a descida.',
      'Faça leve dobra nos joelhos se sentir a lombar arquear.',
      'Solte o ar ao enrolar o quadril no topo.',
    ],
    dicasPostura: ['Descer em 3 segundos sem deixar a lombar descolar é o segredo do exercício.'],
    errosComuns: ['Arquear a lombar ao descer as pernas rápido demais.'],
  },
  {
    id: 'abdominal-infra-paralela',
    nomePt: 'Abdominal Infra na Paralela (Apoio de Antebraços)',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Reto Abdominal (Infra) e Flexores do Quadril',
    musculosSecundarios: ['Oblíquos', 'Serrátil Anterior'],
    equipamento: 'Cadeira Abdominal / Paralela',
    gifUrl: `${CDN}abs/vertical-leg-raise-on-parallel-bars.gif`,
    explicacaoPratica:
      'Apoie os antebraços nas almofadas empurrando os ombros para baixo (longe das orelhas) e cole a lombar no encosto. Eleve as pernas (ou joelhos dobrados) fazendo o giro do quadril para cima no topo soltando o ar, e desça devagar freando qualquer balanço.',
    biomecanicaTecnica:
      'Flexão de quadril seguida de flexão lombar reversa em suspensão apoiada: o encosto dorsal estabiliza o tronco, facilitando foco isolado na retroversão pélvica pelo reto abdominal.',
    instrucoesExecucao: [
      'Mantenha ombros firmes em depressão — não fique afundado entre os ombros.',
      'Enrole a pelve para cima no topo e controle totalmente a descida.',
    ],
    dicasPostura: ['Excelente degrau intermediário antes da elevação na barra fixa.'],
    errosComuns: ['Balançar as pernas com impulso sem tirar o quadril do encosto.'],
  },
  {
    id: 'prancha-dinamica',
    nomePt: 'Prancha Dinâmica com Rotação de Quadril',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Transverso Abdominal e Oblíquos',
    musculosSecundarios: ['Reto Abdominal', 'Glúteos'],
    equipamento: 'Peso Corporal',
    gifUrl: `${CDN}abs/front-plank-with-twist.gif`,
    explicacaoPratica:
      'Entre na posição de prancha nos antebraços com o abdômen travado e gire o quadril devagar para um lado até quase encostar no chão, volte pelo centro apertando firme a barriga e gire para o outro lado sempre com controle.',
    biomecanicaTecnica:
      'Estabilização de antiextensão combinada à rotação controlada lombopélvica: recruta transverso do abdômen, oblíquos internos e externos em trabalho dinâmico de core.',
    instrucoesExecucao: [
      'Mantenha os antebraços firmes e ombros estáveis sem afundar.',
      'Alterne os lados em ritmo lento e respiração contínua.',
    ],
    dicasPostura: ['Priorize controle do centro sobre velocidade de giro.'],
    errosComuns: ['Deixar a lombar cair ou subir demais o quadril durante a rotação.'],
  },
  {
    id: 'prancha-lateral',
    nomePt: 'Prancha Lateral (Side Plank)',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Oblíquos e Quadrado Lombar',
    musculosSecundarios: ['Glúteo Médio', 'Transverso Abdominal'],
    equipamento: 'Peso Corporal',
    gifUrl: `${CDN}abs/side-bridge-v-2.gif`,
    explicacaoPratica:
      'Deite de lado apoiando o cotovelo exatamente abaixo do ombro e empilhe os pés (ou coloque um na frente do outro). Eleve o quadril até formar uma linha reta dos tornozelos aos ombros, contraia abdômen e glúteos e mantenha o corpo firme sem deixar o quadril cair.',
    biomecanicaTecnica:
      'Exercício isométrico de antiflexão lateral no plano frontal: recruta intensamente oblíquo interno/externo, quadrado lombar e glúteo médio, essencial para estabilidade da coluna sob cargas assimétricas.',
    instrucoesExecucao: [
      'Cotovelo alinhado sob o ombro e pescoço neutro.',
      'Execute o mesmo tempo de sustentação para ambos os lados.',
    ],
    dicasPostura: ['Dobre o joelho de baixo como apoio se precisar adaptar a intensidade.'],
    errosComuns: ['Deixar o quadril cair em direção ao solo ou girar o peito para baixo.'],
  },
  {
    id: 'abdominal-obliquo-solo',
    nomePt: 'Abdominal Oblíquo no Solo',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Oblíquos Externo e Interno',
    musculosSecundarios: ['Reto Abdominal'],
    equipamento: 'Colchonete / Peso Corporal',
    gifUrl: `${CDN}abs/oblique-crunches-floor.gif`,
    explicacaoPratica:
      'Deite com as pernas caídas para um lado e os ombros apoiados no chão. Solte o ar subindo o tronco na direção do teto/quadril apertando a lateral da barriga — sem puxar a cabeça com as mãos — segure 1 segundo e desça devagar.',
    biomecanicaTecnica:
      'Flexão lateral e rotação parcial do tronco: isola os oblíquos externos e internos do lado trabalhado mantendo proteção lombar pelo apoio no solo.',
    instrucoesExecucao: [
      'Mãos leves atrás da cabeça apenas como referência, sem tracionar o pescoço.',
      'Execute o mesmo número de repetições dos dois lados.',
    ],
    dicasPostura: ['Foque na contração curta e intensa da lateral do abdômen.'],
    errosComuns: ['Forçar o pescoço para cima com as mãos.'],
  },
  {
    id: 'abdominal-bicicleta',
    nomePt: 'Abdominal Bicicleta / Cruzado',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Oblíquos e Reto Abdominal',
    musculosSecundarios: ['Flexores do Quadril'],
    equipamento: 'Colchonete / Peso Corporal',
    gifUrl: `${CDN}abs/cross-body-crunch.gif`,
    explicacaoPratica:
      'Deite com a lombar bem apoiada e leve o ombro (não apenas o cotovelo!) em direção ao joelho oposto enquanto solta o ar, alternando os lados com controle e sem pressa. Girar o tronco de verdade é o que ativa os oblíquos.',
    biomecanicaTecnica:
      'Flexão espinhal combinada à rotação axial dinâmica: promove coativação simultânea do reto abdominal e das cadeias cruzadas de oblíquos internos e externos.',
    instrucoesExecucao: [
      'Gire o tórax levando o ombro na direção do joelho contrário.',
      'Mantenha ritmo cadenciado (2 segundos por lado) em vez de pedalar freneticamente.',
    ],
    dicasPostura: ['Ritmo controlado gera muito mais estímulo que velocidade desordenada.'],
    errosComuns: ['Puxar a cabeça com as mãos ou movimentar só os cotovelos sem girar o tronco.'],
  },
  {
    id: 'abdominal-russo-twist',
    nomePt: 'Torção Russa (Russian Twist)',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Oblíquos e Core Rotacional',
    musculosSecundarios: ['Reto Abdominal', 'Flexores do Quadril'],
    equipamento: 'Peso Corporal, Anilha ou Halter',
    gifUrl: `${CDN}abs/russian-twist.gif`,
    explicacaoPratica:
      'Sente-se inclinando o tronco levemente para trás (~45°) com o peito aberto e a coluna reta — pés apoiados no chão (ou levemente suspensos para avançados). Gire o tronco inteiro de um lado para o outro acompanhando o movimento com o olhar e mantendo o abdômen travado.',
    biomecanicaTecnica:
      'Rotação dinâmica do tronco no plano transversal sob estabilização isométrica em flexão: fortalece oblíquos internos, externos e a capacidade de controle rotacional do core.',
    instrucoesExecucao: [
      'Coluna longa e neutra (evite encolher e arredondar a lombar).',
      'Gire o tórax completamente para cada lado em ritmo controlado.',
    ],
    dicasPostura: ['Manter os calcanhares no chão garante mais estabilidade lombar para iniciantes.'],
    errosComuns: ['Apenas mover as mãos de um lado ao outro sem rodar o tronco.'],
  },
  {
    id: 'roda-abdominal',
    nomePt: 'Roda Abdominal (Ab Wheel)',
    grupoMuscular: 'Abdômen',
    musculoPrimario: 'Reto Abdominal e Transverso Profundo',
    musculosSecundarios: ['Latíssimo do Dorso', 'Serrátil Anterior', 'Glúteos'],
    equipamento: 'Roda Abdominal (Ab Wheel)',
    gifUrl: `${CDN}abs/wheel-rollerout.gif`,
    explicacaoPratica:
      'Ajoelhe-se em um colchonete, encaixe o quadril para dentro (apertando glúteos e puxando o umbigo para a coluna) antes de rolar a roda para frente. Vá avançando devagar só até o ponto onde a sua lombar continua 100% firme sem afundar, e puxe a roda de volta usando a força do abdômen.',
    biomecanicaTecnica:
      'Exercício avançado de antiextensão lombar com alavanca dinâmica longa: impõe altíssima tensão excêntrica e isométrica sobre reto abdominal, transverso e latíssimo do dorso durante a extensão glenoumeral.',
    instrucoesExecucao: [
      'Mantenha retroversão pélvica (encaixe de glúteos) do começo ao fim.',
      'Aumente a distância percorrida aos poucos conforme ganhar controle.',
      'Puxe de volta sem jogar o quadril muito para trás nos calcanhares.',
    ],
    dicasPostura: ['Comece em amplitude curta controlada — nunca sacrifique a lombar para ir até o chão.'],
    errosComuns: ['Deixar a lombar afundar ("quebrar a coluna") na extensão máxima.'],
  },
];
