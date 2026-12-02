import {
  BodyMeasurement,
  DailyCheckIn,
  ExerciseItem,
  GoalProtocolId,
  NotificationItem,
  PersonalRecord,
  UserProfile,
  WorkoutCategory,
  WorkoutSessionLog,
  WorkoutSplit,
} from '../types';

export const ASSETS = {
  workoutHeroBench: '/src/assets/images/workout_hero_bench_1796145582849.jpg',
  barbellBench: '/src/assets/images/exercise_barbell_bench_1796145582444.jpg',
  inclinePress: '/src/assets/images/exercise_incline_press_1796145582999.jpg',
  homePushup: '/src/assets/images/exercise_home_pushup_1796145582850.jpg',
  progressBefore: '/src/assets/images/progress_before_1796145582876.jpg',
  progressAfter: '/src/assets/images/progress_after_1796145583429.jpg',
};

export const GOAL_PROTOCOLS: Record<
  GoalProtocolId,
  {
    id: GoalProtocolId;
    title: string;
    subtitle: string;
    setsReps: string;
    recommended?: boolean;
    restSeconds: number;
    icon: string;
  }
> = {
  hypertrophy: {
    id: 'hypertrophy',
    title: 'Hipertrofia',
    subtitle: 'Carga moderada/alta · 90s descanso',
    setsReps: '4 × 8-12',
    recommended: true,
    restSeconds: 90,
    icon: 'fitness_center',
  },
  endurance: {
    id: 'endurance',
    title: 'Resistência & Queima',
    subtitle: 'Ritmo contínuo · 45s descanso',
    setsReps: '3 × 15-20',
    restSeconds: 45,
    icon: 'local_fire_department',
  },
  strength: {
    id: 'strength',
    title: 'Força Pura',
    subtitle: 'Carga máxima · 180s descanso',
    setsReps: '5 × 5',
    restSeconds: 180,
    icon: 'bolt',
  },
};

// --- TREINO A: PEITO, OMBROS E TRÍCEPS ---
export const TREINO_A_EXERCISES: ExerciseItem[] = [
  {
    id: 'supino-halteres',
    order: 1,
    name: 'Supino Reto com Halteres',
    shortName: 'Supino Reto c/ Halteres',
    categoryLabel: 'Membros Superiores · Empurrar',
    muscleGroup: 'Peitoral Maior',
    equipment: 'Halteres + Banco',
    description:
      'Foco total na contração das fibras peitorais com liberdade articular nos punhos e preservação dos ombros.',
    setsCount: 4,
    repsRange: '8 a 10 reps',
    currentLoadLabel: '26 kg cada',
    cadence: '3-1-1',
    rpe: 'RPE 8-9',
    image: ASSETS.workoutHeroBench,
    biomechanics: {
      angle: '45°',
      angleNote: 'Protege o manguito',
      scapula: 'Aduzidas',
      scapulaNote: 'Peito estufado',
      cadence: '3-0-1-0',
      cadenceNote: 'Descida controlada',
    },
    muscles: [
      { name: 'Peitoral Maior (Esterno-costal)', activation: 100, isPrimary: true },
      { name: 'Tríceps Braquial', activation: 68 },
      { name: 'Deltóide Anterior', activation: 52 },
    ],
    mistakes: [
      {
        title: 'Cotovelos abertos em 90° (Em T)',
        fix: 'Gera atrito excessivo no manguito rotador. Mantenha em seta (45°).',
      },
      {
        title: 'Hiperextensão lombar exagerada',
        fix: 'Mantenha os pés firmes no chão e o abdômen contraído durante todo o arco.',
      },
    ],
    videoCues: [
      'Retraia as escápulas antes de iniciar a primeira descida.',
      'Desça os halteres em 3 segundos até a linha lateral do peito.',
      'Empurre com potência mantendo os punhos alinhados sobre os cotovelos.',
    ],
    sets: [
      { id: 1, prevLabel: '24kg × 12', weight: 24, reps: 12, completed: true, rpeTarget: 'RPE 7.5' },
      { id: 2, prevLabel: '26kg × 10', weight: 26, reps: 10, completed: true, rpeTarget: 'RPE 8.0' },
      { id: 3, prevLabel: '26kg × 10', weight: 26, reps: 10, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 4, prevLabel: '28kg × 8', weight: 28, reps: 8, completed: false, rpeTarget: 'RPE 9.0' },
    ],
    homeAlternative: {
      name: 'Flexão em Déficit c/ Mochila',
      shortName: 'Flexão em Déficit',
      equipment: 'Apoios / Livros + Mochila',
      description:
        'Apoiar as mãos em 2 suportes elevados (ou halteres) amplia o alongamento peitoral além do solo, igualando a amplitude do supino com halteres.',
      equivalenceNote:
        'Amplitude estendida + mochila carregada (10–15 kg) gera a mesma tensão mecânica no peitoral maior (RPE 8.5–9).',
      setsCount: 4,
      repsRange: '8 a 12 reps',
      currentLoadLabel: 'Peso + 12 kg',
      cadence: '3-1-1',
      rpe: 'RPE 8-9',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '45°',
        angleNote: 'Cotovelos em seta',
        scapula: 'Livre + Retraída',
        scapulaNote: 'Desça abaixo das mãos',
        cadence: '3-1-1-0',
        cadenceNote: 'Pausa 1s no alongamento',
      },
      mistakes: [
        {
          title: 'Deixar o quadril cair no meio da série',
          fix: 'Contraia glúteos e abdômen como em uma prancha rígida do início ao fim.',
        },
        {
          title: 'Encurtar a descida antes do déficit',
          fix: 'Desça o peito abaixo da linha dos apoios mantendo o controle excêntrico.',
        },
      ],
      videoCues: [
        'Posicione os apoios levemente mais largos que os ombros e firme a mochila nas costas.',
        'Desça por 3 segundos até alongar profundamente o peitoral abaixo da linha das mãos.',
        'Faça 1 segundo de pausa no fundo e empurre de forma explosiva sem perder o core.',
      ],
    },
  },
  {
    id: 'supino-barra',
    order: 2,
    name: 'Supino Reto com Barra',
    shortName: 'Supino Reto Barra',
    categoryLabel: 'Membros Superiores · Força Base',
    muscleGroup: 'Peitoral Maior',
    equipment: 'Barra Olímpica',
    description:
      'Movimento composto principal para ganho de força e volume no peitoral médio.',
    setsCount: 4,
    repsRange: '8 a 10 reps',
    currentLoadLabel: '84 kg atual',
    cadence: '3-0-1',
    rpe: 'RPE 8.5',
    image: ASSETS.barbellBench,
    biomechanics: {
      angle: '45°',
      angleNote: 'Trajetória em J',
      scapula: 'Deprimidas',
      scapulaNote: 'Base estável',
      cadence: '3-0-1-0',
      cadenceNote: 'Toque suave no tórax',
    },
    muscles: [
      { name: 'Peitoral Maior', activation: 100, isPrimary: true },
      { name: 'Tríceps Braquial', activation: 72 },
      { name: 'Deltóide Anterior', activation: 58 },
    ],
    mistakes: [
      {
        title: 'Quicar a barra no esterno',
        fix: 'Controle o último terço da descida e faça uma micro-pausa antes de subir.',
      },
      {
        title: 'Descolar os glúteos do banco',
        fix: 'Mantenha o quadril fixo e gere força pelas pernas (leg drive).',
      },
    ],
    videoCues: [
      'Alinhe os olhos sob a barra antes de retirar do suporte.',
      'Quebre a barra imaginariamente para engajar os dorsais.',
      'Suba em trajetória levemente diagonal em direção aos ombros.',
    ],
    sets: [
      { id: 1, prevLabel: '80kg × 10', weight: 82, reps: 10, completed: false, rpeTarget: 'RPE 8.0' },
      { id: 2, prevLabel: '82kg × 9', weight: 84, reps: 9, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 3, prevLabel: '84kg × 8', weight: 84, reps: 8, completed: false, rpeTarget: 'RPE 9.0' },
      { id: 4, prevLabel: '84kg × 8', weight: 84, reps: 8, completed: false, rpeTarget: 'RPE 9.0' },
    ],
    homeAlternative: {
      name: 'Flexão Arqueiro Alternada',
      shortName: 'Flexão Arqueiro',
      equipment: 'Peso Corporal (Solo)',
      description:
        'Desloca cerca de 75% do peso corporal para um lado por vez, replicando a sobrecarga pesada do supino reto com barra sem precisar de anilhas.',
      equivalenceNote:
        'Sobrecarga unilateral no empurrão horizontal: entrega força máxima e recrutamento de fibras rápidas equivalente a 80%+ de 1RM.',
      setsCount: 4,
      repsRange: '6 a 8 reps/lado',
      currentLoadLabel: 'Unilateral (75% PC)',
      cadence: '3-1-1',
      rpe: 'RPE 8.5',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '45°',
        angleNote: 'Braço ativo junto ao tronco',
        scapula: 'Estabilizada',
        scapulaNote: 'Braço de apoio estendido',
        cadence: '3-1-1-0',
        cadenceNote: 'Controle unilateral',
      },
      mistakes: [
        {
          title: 'Dobrar o braço auxiliar durante a descida',
          fix: 'Mantenha o braço oposto totalmente estendido para concentrar a carga no lado ativo.',
        },
        {
          title: 'Rotacionar o tronco na subida',
          fix: 'Mantenha o peito paralelo ao solo durante toda a repetição.',
        },
      ],
      videoCues: [
        'Abra as mãos além da largura dos ombros com os dedos apontando levemente para fora.',
        'Desça o peito em direção à mão direita mantendo o braço esquerdo esticado.',
        'Empurre com força pelo peitoral direito e alterne ou complete todas de um lado.',
      ],
    },
  },
  {
    id: 'supino-inclinado',
    order: 3,
    name: 'Supino Inclinado com Halteres',
    shortName: 'Supino Inclinado',
    categoryLabel: 'Porção Clavicular · Empurrar',
    muscleGroup: 'Peitoral Superior',
    equipment: 'Halteres',
    description:
      'Banco a 30° para maximizar a ativação do peitoral superior sem sobrecarga excessiva nos deltoides.',
    setsCount: 3,
    repsRange: '10 a 12 reps',
    currentLoadLabel: '28 kg cada',
    cadence: '2-1-1',
    rpe: 'RPE 8.0',
    image: ASSETS.inclinePress,
    biomechanics: {
      angle: '30°',
      angleNote: 'Inclinação do banco',
      scapula: 'Fixas',
      scapulaNote: 'Ombros para baixo',
      cadence: '2-1-1-0',
      cadenceNote: 'Pausa de 1s embaixo',
    },
    muscles: [
      { name: 'Peitoral Superior (Clavicular)', activation: 100, isPrimary: true },
      { name: 'Deltóide Anterior', activation: 66 },
      { name: 'Tríceps Braquial', activation: 54 },
    ],
    mistakes: [
      {
        title: 'Banco inclinado acima de 45°',
        fix: 'Reduza para 30° para evitar que os ombros assumam todo o trabalho.',
      },
      {
        title: 'Bater os halteres no topo',
        fix: 'Mantenha tensão constante parando antes do toque metálico.',
      },
    ],
    videoCues: [
      'Ajuste o encosto a 30 graus.',
      'Desça os halteres ampliando o peitoral sem perder o arco torácico.',
      'Expire durante a fase concêntrica.',
    ],
    sets: [
      { id: 1, prevLabel: '26kg × 12', weight: 28, reps: 12, completed: false, rpeTarget: 'RPE 8.0' },
      { id: 2, prevLabel: '28kg × 10', weight: 28, reps: 10, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 3, prevLabel: '28kg × 10', weight: 28, reps: 10, completed: false, rpeTarget: 'RPE 8.5' },
    ],
    homeAlternative: {
      name: 'Flexão Declinada (Pés Elevados)',
      shortName: 'Flexão Declinada',
      equipment: 'Cadeira / Sofá (45 cm)',
      description:
        'Elevar os pés a 30° de inclinação reproduz exatamente o vetor mecânico do supino inclinado, direcionando a carga para a porção clavicular.',
      equivalenceNote:
        'Mesmo ângulo de 30° sobre as fibras superiores do peitoral com pausa isométrica de 1s na base.',
      setsCount: 3,
      repsRange: '10 a 14 reps',
      currentLoadLabel: 'Pés Elevados + Pausa',
      cadence: '3-1-1',
      rpe: 'RPE 8.5',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '30°',
        angleNote: 'Altura dos pés ~45 cm',
        scapula: 'Deprimidas',
        scapulaNote: 'Longe das orelhas',
        cadence: '3-1-1-0',
        cadenceNote: 'Pausa 1s perto do chão',
      },
      mistakes: [
        {
          title: 'Elevar demais o quadril (virando Pike Push-up)',
          fix: 'Mantenha tronco e pernas em linha reta para manter o foco no peitoral superior.',
        },
        {
          title: 'Olhar para os pés durante a descida',
          fix: 'Olhe levemente à frente das mãos mantendo a cervical neutra.',
        },
      ],
      videoCues: [
        'Apoie a ponta dos pés sobre um banco, sofá ou cadeira firme.',
        'Desça controladamente trazendo a parte superior do peito próxima ao solo.',
        'Empurre esmagando o peitoral superior no topo sem travar bruscamente os cotovelos.',
      ],
    },
  },
  {
    id: 'elevacao-lateral',
    order: 4,
    name: 'Elevação Lateral Estrita',
    shortName: 'Elevação Lateral',
    categoryLabel: 'Ombros · Isolamento',
    muscleGroup: 'Deltoide Lateral',
    equipment: 'Halteres / Polia',
    description:
      'Abdução no plano escapular com controle de descida para máximo estresse metabólico lateral.',
    setsCount: 4,
    repsRange: '12 a 15 reps',
    currentLoadLabel: '12 kg cada',
    cadence: '2-0-2',
    rpe: 'RPE 8.5',
    image: ASSETS.workoutHeroBench,
    biomechanics: {
      angle: '30°',
      angleNote: 'Plano escapular',
      scapula: 'Neutra',
      scapulaNote: 'Sem elevar trapézio',
      cadence: '2-0-2-0',
      cadenceNote: 'Sem impulso lombar',
    },
    muscles: [
      { name: 'Deltóide Lateral', activation: 100, isPrimary: true },
      { name: 'Supraespinhal', activation: 48 },
      { name: 'Trapézio Superior', activation: 34 },
    ],
    mistakes: [
      {
        title: 'Dar impulso com o quadril',
        fix: 'Reduza a carga se precisar balançar o tronco para iniciar a subida.',
      },
      {
        title: 'Elevar além da linha dos ombros',
        fix: 'Pare na altura paralela ao solo para manter tensão contínua no deltóide.',
      },
    ],
    videoCues: [
      'Incline levemente o tronco à frente (10°).',
      'Conduza o movimento pelos cotovelos, não pelas mãos.',
      'Segure a descida por 2 segundos completos.',
    ],
    sets: [
      { id: 1, prevLabel: '12kg × 15', weight: 12, reps: 15, completed: false, rpeTarget: 'RPE 8.0' },
      { id: 2, prevLabel: '12kg × 14', weight: 12, reps: 14, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 3, prevLabel: '12kg × 12', weight: 12, reps: 12, completed: false, rpeTarget: 'RPE 9.0' },
      { id: 4, prevLabel: '12kg × 12', weight: 12, reps: 12, completed: false, rpeTarget: 'RPE 9.0' },
    ],
    homeAlternative: {
      name: 'Elevação Lateral Inclinada (Apoio na Porta)',
      shortName: 'Elev. Lateral Inclinada',
      equipment: 'Halter / Mochila / Galão',
      description:
        'Segurando o batente da porta e inclinando o corpo lateralmente, elimina-se o ponto morto inicial igualando a tensão contínua da polia.',
      equivalenceNote:
        'Curva de resistência idêntica à polia baixa: alta tensão já nos primeiros graus de abdução com carga menor.',
      setsCount: 4,
      repsRange: '12 a 15 reps/lado',
      currentLoadLabel: '8–10 kg (Mochila/Halter)',
      cadence: '2-1-2',
      rpe: 'RPE 8.5',
      image: ASSETS.inclinePress,
      biomechanics: {
        angle: '25°',
        angleNote: 'Inclinação lateral do corpo',
        scapula: 'Deprimida',
        scapulaNote: 'Ombro encaixado',
        cadence: '2-1-2-0',
        cadenceNote: 'Pico 1s no topo',
      },
      mistakes: [
        {
          title: 'Encolher o ombro ativo ao subir',
          fix: 'Empurre o ombro para baixo pensando em afastar o peso da lateral do corpo.',
        },
        {
          title: 'Rotacionar o punho para baixo',
          fix: 'Mantenha o punho neutro e o cotovelo ligeiramente à frente do tronco.',
        },
      ],
      videoCues: [
        'Segure firme o batente de uma porta com a mão livre e incline o corpo 20–25°.',
        'Eleve o braço ativo no plano escapular até ficar paralelo ao chão.',
        'Segure 1 segundo no topo e desça em 2 segundos sem relaxar o músculo.',
      ],
    },
  },
  {
    id: 'triceps-corda',
    order: 5,
    name: 'Tríceps Corda no Pulley',
    shortName: 'Tríceps Corda',
    categoryLabel: 'Braços · Extensão',
    muscleGroup: 'Tríceps Braquial',
    equipment: 'Corda / Polia',
    description:
      'Extensão completa no cabo abrindo as pontas da corda no ponto final para contração máxima.',
    setsCount: 3,
    repsRange: '12 a 15 reps',
    currentLoadLabel: '35 kg polia',
    cadence: '2-1-2',
    rpe: 'RPE 8.5',
    image: ASSETS.inclinePress,
    biomechanics: {
      angle: '0°',
      angleNote: 'Cotovelos junto ao tronco',
      scapula: 'Estáveis',
      scapulaNote: 'Ombros travados',
      cadence: '2-1-2-0',
      cadenceNote: 'Pico de contração 1s',
    },
    muscles: [
      { name: 'Tríceps Braquial (Cabeça Lateral)', activation: 100, isPrimary: true },
      { name: 'Tríceps Braquial (Cabeça Medial)', activation: 82 },
      { name: 'Cabeça Longa do Tríceps', activation: 64 },
    ],
    mistakes: [
      {
        title: 'Mover os ombros durante a extensão',
        fix: 'Mantenha os braços colados às costelas como dobradiças fixas.',
      },
      {
        title: 'Encurtar a amplitude na subida',
        fix: 'Suba até o antebraço encostar levemente no bíceps sem soltar os ombros.',
      },
    ],
    videoCues: [
      'Estabilize o tronco com leve inclinação à frente.',
      'Estenda completamente os cotovelos separando a corda ao lado das coxas.',
      'Segure 1 segundo no pico antes de controlar o retorno.',
    ],
    sets: [
      { id: 1, prevLabel: '35kg × 14', weight: 35, reps: 14, completed: false, rpeTarget: 'RPE 8.0' },
      { id: 2, prevLabel: '35kg × 12', weight: 35, reps: 12, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 3, prevLabel: '35kg × 12', weight: 35, reps: 12, completed: false, rpeTarget: 'RPE 9.0' },
    ],
    homeAlternative: {
      name: 'Extensão de Tríceps no Apoio (Bodyweight Skullcrusher)',
      shortName: 'Tríceps Apoio Elevado',
      equipment: 'Mesa Firme / Banco / Sofá',
      description:
        'Extensão pura de cotovelos usando o peso corporal contra uma superfície elevada, isolando todas as cabeças do tríceps com intensidade regulável pela distância dos pés.',
      equivalenceNote:
        'Afastar os pés aumenta a alavanca instantaneamente, gerando pico de contração e alongamento superior ao pulley.',
      setsCount: 3,
      repsRange: '10 a 15 reps',
      currentLoadLabel: 'Peso Corporal (Alavanca)',
      cadence: '3-1-1',
      rpe: 'RPE 8.5',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '15°',
        angleNote: 'Cotovelos fechados à frente',
        scapula: 'Estáveis',
        scapulaNote: 'Core em prancha',
        cadence: '3-1-1-0',
        cadenceNote: 'Flexão profunda controlada',
      },
      mistakes: [
        {
          title: 'Abrir os cotovelos para fora na descida',
          fix: 'Mantenha os cotovelos apontando para o solo e alinhados com os ombros.',
        },
        {
          title: 'Transformar o movimento em flexão de braço',
          fix: 'Desça a testa abaixo da linha das mãos movendo apenas a articulação do cotovelo.',
        },
      ],
      videoCues: [
        'Apoie as mãos na largura dos ombros na borda de um banco ou mesa estável.',
        'Flexione os cotovelos levando a testa abaixo das mãos em 3 segundos.',
        'Estenda totalmente os cotovelos contraindo o tríceps por 1 segundo no topo.',
      ],
    },
  },
];

// --- TREINO B: COSTAS, POSTERIOR E BÍCEPS ---
export const TREINO_B_EXERCISES: ExerciseItem[] = [
  {
    id: 'puxada-frente',
    order: 1,
    name: 'Puxada Aberta no Pulley',
    shortName: 'Puxada Aberta',
    categoryLabel: 'Membros Superiores · Puxar Vertical',
    muscleGroup: 'Grande Dorsal',
    equipment: 'Polia Alta',
    description:
      'Depressão escapular iniciando o movimento para máximo alargamento dorsal e espessura lateral.',
    setsCount: 4,
    repsRange: '8 a 12 reps',
    currentLoadLabel: '70 kg polia',
    cadence: '2-1-2',
    rpe: 'RPE 8.5',
    image: ASSETS.barbellBench,
    biomechanics: {
      angle: '15°',
      angleNote: 'Leve inclinação dorsal',
      scapula: 'Deprimidas',
      scapulaNote: 'Inicia puxando os ombros',
      cadence: '2-1-2-0',
      cadenceNote: 'Segura 1s no esterno',
    },
    muscles: [
      { name: 'Grande Dorsal (Latíssimo)', activation: 100, isPrimary: true },
      { name: 'Redondo Maior & Romboides', activation: 74 },
      { name: 'Bíceps Braquial', activation: 58 },
    ],
    mistakes: [
      {
        title: 'Balançar o tronco para trás usando impulso',
        fix: 'Trave as coxas sob o apoio e puxe direcionando os cotovelos para o quadril.',
      },
      {
        title: 'Puxar com os bíceps deixando os ombros altos',
        fix: 'Abaixe as escápulas antes de dobrar os cotovelos.',
      },
    ],
    videoCues: [
      'Segure a barra um pouco além da largura dos ombros.',
      'Deprima as escápulas e conduza os cotovelos em direção às costelas.',
      'Controle o retorno alongando totalmente os dorsais no topo.',
    ],
    sets: [
      { id: 1, prevLabel: '65kg × 12', weight: 70, reps: 12, completed: false, rpeTarget: 'RPE 8.0' },
      { id: 2, prevLabel: '70kg × 10', weight: 70, reps: 10, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 3, prevLabel: '70kg × 10', weight: 72, reps: 9, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 4, prevLabel: '72kg × 8', weight: 72, reps: 8, completed: false, rpeTarget: 'RPE 9.0' },
    ],
    homeAlternative: {
      name: 'Barra Fixa Pronada (ou Puxada Deslizante no Solo)',
      shortName: 'Barra Fixa / Pulldown Solo',
      equipment: 'Barra de Porta ou Toalha no Piso',
      description:
        'A barra fixa pronada (ou deslizamento prono com toalha sob o peito no piso liso) reproduz exatamente a adução de ombros do pulley alto.',
      equivalenceNote:
        'Mesmo plano vertical de puxada com recrutamento máximo do grande dorsal; se não tiver barra, faça a puxada deslizante com contração isométrica de 2s.',
      setsCount: 4,
      repsRange: '8 a 12 reps',
      currentLoadLabel: 'Peso Corporal',
      cadence: '3-1-1',
      rpe: 'RPE 8.5',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '15°',
        angleNote: 'Peito projetado à barra',
        scapula: 'Deprimidas',
        scapulaNote: 'Puxe cotovelos ao bolso',
        cadence: '3-1-1-0',
        cadenceNote: 'Excêntrica lenta 3s',
      },
      mistakes: [
        {
          title: 'Subir dando trancos com as pernas (kipping)',
          fix: 'Mantenha o corpo estendido e abdômen firme durante toda a subida.',
        },
        {
          title: 'Não estender os braços no final da descida',
          fix: 'Desça até o alongamento completo dos dorsais para estimular hipertrofia máxima.',
        },
      ],
      videoCues: [
        'Na barra de porta: abra a pegada além dos ombros e puxe o peito em direção à barra.',
        'Sem barra: deite de bruços sobre uma toalha em piso liso, estenda os braços e puxe o corpo para frente arrastando pelas dorsais.',
        'Segure 1 segundo no pico de contração e controle a volta em 3 segundos.',
      ],
    },
  },
  {
    id: 'remada-curvada',
    order: 2,
    name: 'Remada Curvada com Halteres',
    shortName: 'Remada Halteres',
    categoryLabel: 'Membros Superiores · Puxar Horizontal',
    muscleGroup: 'Romboides & Dorsal',
    equipment: 'Halteres',
    description:
      'Puxada em direção ao quadril mantendo a coluna neutra e core firme para espessura dorsal.',
    setsCount: 4,
    repsRange: '10 a 12 reps',
    currentLoadLabel: '26 kg cada',
    cadence: '2-1-2',
    rpe: 'RPE 8.5',
    image: ASSETS.workoutHeroBench,
    biomechanics: {
      angle: '45°',
      angleNote: 'Tronco inclinado firme',
      scapula: 'Retraídas',
      scapulaNote: 'Esmague o meio das costas',
      cadence: '2-1-2-0',
      cadenceNote: 'Pausa 1s na contração',
    },
    muscles: [
      { name: 'Grande Dorsal & Romboides', activation: 100, isPrimary: true },
      { name: 'Trapézio Médio', activation: 78 },
      { name: 'Bíceps & Braquial', activation: 60 },
    ],
    mistakes: [
      {
        title: 'Arredondar a lombar durante a puxada',
        fix: 'Empurre o quadril para trás e trave o abdômen antes de iniciar a série.',
      },
      {
        title: 'Puxar verticalmente em direção ao peito',
        fix: 'Direcione os halteres em arco para a linha do quadril.',
      },
    ],
    videoCues: [
      'Incline o tronco a 45 graus mantendo as costas perfeitamente alinhadas.',
      'Puxe os cotovelos rente ao corpo levando a carga até a linha do quadril.',
      'Segure 1 segundo contraindo o meio das costas antes de estender.',
    ],
    sets: [
      { id: 1, prevLabel: '24kg × 12', weight: 26, reps: 12, completed: false, rpeTarget: 'RPE 8.0' },
      { id: 2, prevLabel: '26kg × 10', weight: 26, reps: 10, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 3, prevLabel: '26kg × 10', weight: 28, reps: 10, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 4, prevLabel: '28kg × 10', weight: 28, reps: 9, completed: false, rpeTarget: 'RPE 9.0' },
    ],
    homeAlternative: {
      name: 'Remada Australiana Sob Mesa Firme (ou Mochila Unilateral)',
      shortName: 'Remada Australiana',
      equipment: 'Mesa Firme / Lençol na Porta',
      description:
        'Remada invertida puxando o peito contra a borda de uma mesa resistente (ou remada serrote unilateral com mochila carregada com livros).',
      equivalenceNote:
        'Pés elevados aumentam a carga para ~70% do peso corporal, igualando a intensidade da remada pesada com halteres.',
      setsCount: 4,
      repsRange: '10 a 12 reps',
      currentLoadLabel: 'Peso Corporal / Mochila',
      cadence: '2-1-2',
      rpe: 'RPE 8.5',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '0°',
        angleNote: 'Corpo reto como prancha',
        scapula: 'Retraídas',
        scapulaNote: 'Peito toca a borda',
        cadence: '2-1-2-0',
        cadenceNote: 'Pausa 1s no topo',
      },
      mistakes: [
        {
          title: 'Deixar o quadril cair ao puxar',
          fix: 'Contraia os glúteos para manter ombros, quadril e tornozelos alinhados.',
        },
        {
          title: 'Encolher o pescoço na puxada',
          fix: 'Mantenha o peito aberto e puxe os cotovelos para trás.',
        },
      ],
      videoCues: [
        'Posicione-se sob uma mesa firme (ou apoie o joelho no sofá para fazer remada unilateral com mochila pesada).',
        'Puxe o tórax até encostar na borda esmagando as escápulas por 1 segundo.',
        'Desça controladamente em 2 segundos até estender completamente os braços.',
      ],
    },
  },
  {
    id: 'face-pull',
    order: 3,
    name: 'Face Pull na Polia Alta',
    shortName: 'Face Pull Polia',
    categoryLabel: 'Posterior de Ombro · Estabilidade',
    muscleGroup: 'Deltóide Posterior',
    equipment: 'Corda / Polia',
    description:
      'Puxada em direção à testa com rotação externa para construir deltoides posteriores e saúde escapular.',
    setsCount: 3,
    repsRange: '12 a 15 reps',
    currentLoadLabel: '25 kg polia',
    cadence: '2-2-2',
    rpe: 'RPE 8.0',
    image: ASSETS.inclinePress,
    biomechanics: {
      angle: '90°',
      angleNote: 'Rotação externa no topo',
      scapula: 'Aduzidas',
      scapulaNote: 'Cotovelos na linha da orelha',
      cadence: '2-2-2-0',
      cadenceNote: 'Isometria 2s atrás',
    },
    muscles: [
      { name: 'Deltóide Posterior', activation: 100, isPrimary: true },
      { name: 'Trapézio Médio & Inferior', activation: 80 },
      { name: 'Manguito Rotador (Infraespinhal)', activation: 72 },
    ],
    mistakes: [
      {
        title: 'Usar carga excessiva perdendo a rotação externa',
        fix: 'Priorize levar os punhos atrás das orelhas com controle absoluto.',
      },
      {
        title: 'Inclinar o tronco demais para compensar',
        fix: 'Use base alternada nos pés para estabilidade total.',
      },
    ],
    videoCues: [
      'Puxe a corda separando as pontas em direção às têmporas.',
      'Faça rotação externa dos ombros ao final do curso (pose de duplo bíceps).',
      'Mantenha 2 segundos de pico antes de controlar o retorno.',
    ],
    sets: [
      { id: 1, prevLabel: '25kg × 15', weight: 25, reps: 15, completed: false, rpeTarget: 'RPE 8.0' },
      { id: 2, prevLabel: '25kg × 14', weight: 25, reps: 14, completed: false, rpeTarget: 'RPE 8.0' },
      { id: 3, prevLabel: '25kg × 12', weight: 25, reps: 13, completed: false, rpeTarget: 'RPE 8.5' },
    ],
    homeAlternative: {
      name: 'Face Pull c/ Toalha na Porta (ou Crucifixo Inverso Pronado)',
      shortName: 'Face Pull c/ Toalha',
      equipment: 'Toalha / Lençol na Maçaneta',
      description:
        'Prendendo uma toalha ou lençol na porta e inclinando o corpo para trás, executa-se a puxada facial com rotação externa usando o peso corporal.',
      equivalenceNote:
        'Ativa deltoide posterior, trapézio médio e manguito rotador na mesma mecânica do cabo com resistência ajustável pelo passo à frente.',
      setsCount: 3,
      repsRange: '12 a 15 reps',
      currentLoadLabel: 'Peso Corporal (Inclinado)',
      cadence: '2-2-2',
      rpe: 'RPE 8.0',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '90°',
        angleNote: 'Mãos atrás das orelhas',
        scapula: 'Retraídas',
        scapulaNote: 'Sem subir trapézio superior',
        cadence: '2-2-2-0',
        cadenceNote: 'Pico isométrico 2s',
      },
      mistakes: [
        {
          title: 'Puxar a toalha para o peito em vez da testa',
          fix: 'Eleve os cotovelos na altura dos ombros e gire os antebraços para trás.',
        },
        {
          title: 'Flexionar o quadril para ajudar a subir',
          fix: 'Mantenha o corpo reto dos tornozelos aos ombros.',
        },
      ],
      videoCues: [
        'Enrole uma toalha resistente em torno de uma maçaneta firme (com a porta fechada contra você).',
        'Incline o corpo para trás com braços estendidos e puxe o rosto em direção às mãos abrindo os cotovelos.',
        'Segure 2 segundos com as escápulas unidas e retorne lentamente.',
      ],
    },
  },
  {
    id: 'rosca-direta',
    order: 4,
    name: 'Rosca Direta Barra W',
    shortName: 'Rosca Barra W',
    categoryLabel: 'Braços · Flexão de Cotovelo',
    muscleGroup: 'Bíceps Braquial',
    equipment: 'Barra W',
    description:
      'Flexão estrita de cotovelos com pegada semi-supinada que protege os punhos e maximiza o pico do bíceps.',
    setsCount: 3,
    repsRange: '10 a 12 reps',
    currentLoadLabel: '32 kg total',
    cadence: '2-1-3',
    rpe: 'RPE 8.5',
    image: ASSETS.workoutHeroBench,
    biomechanics: {
      angle: '0°',
      angleNote: 'Cotovelos fixos ao lado',
      scapula: 'Estáveis',
      scapulaNote: 'Peito aberto',
      cadence: '2-1-3-0',
      cadenceNote: 'Descida lenta 3s',
    },
    muscles: [
      { name: 'Bíceps Braquial', activation: 100, isPrimary: true },
      { name: 'Braquial Anterior', activation: 76 },
      { name: 'Braquiorradial', activation: 54 },
    ],
    mistakes: [
      {
        title: 'Jogar os cotovelos para frente no início da subida',
        fix: 'Mantenha os cotovelos estacionários junto às costelas até quase o topo.',
      },
      {
        title: 'Balançar a lombar para vencer a inércia',
        fix: 'Contraia glúteos e abdômen ou encoste as costas na parede.',
      },
    ],
    videoCues: [
      'Estenda quase totalmente os braços na base sem relaxar a tensão.',
      'Suba controlando a contração do bíceps por 1 segundo no topo.',
      'Desça em 3 segundos completos para maximizar microlesões hipertróficas.',
    ],
    sets: [
      { id: 1, prevLabel: '30kg × 12', weight: 32, reps: 12, completed: false, rpeTarget: 'RPE 8.0' },
      { id: 2, prevLabel: '32kg × 10', weight: 32, reps: 11, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 3, prevLabel: '32kg × 10', weight: 32, reps: 10, completed: false, rpeTarget: 'RPE 9.0' },
    ],
    homeAlternative: {
      name: 'Rosca Direta c/ Mochila na Toalha (ou Rosca Chin-up Sob Mesa)',
      shortName: 'Rosca c/ Mochila / Toalha',
      equipment: 'Mochila Carregada + Toalha ou Halteres',
      description:
        'Passe uma toalha pela alça de uma mochila carregada (ou use pegada supinada fechada na remada sob mesa) para isolar o bíceps com carga progressiva real.',
      equivalenceNote:
        'A pegada na toalha recruta fortemente bíceps e antebraços com cadência 2-1-3, entregando o mesmo estresse mecânico da Barra W.',
      setsCount: 3,
      repsRange: '10 a 12 reps',
      currentLoadLabel: '16–22 kg (Mochila)',
      cadence: '2-1-3',
      rpe: 'RPE 8.5',
      image: ASSETS.inclinePress,
      biomechanics: {
        angle: '0°',
        angleNote: 'Cotovelos travados ao corpo',
        scapula: 'Deprimidas',
        scapulaNote: 'Costas apoiadas se quiser estrito',
        cadence: '2-1-3-0',
        cadenceNote: 'Excêntrica 3s sob tensão',
      },
      mistakes: [
        {
          title: 'Deixar a mochila balançar durante a série',
          fix: 'Puxe de forma contínua e pare brevemente na base antes de iniciar a próxima rep.',
        },
        {
          title: 'Dobrar os punhos para trás',
          fix: 'Mantenha os punhos neutros e firmes durante toda a flexão.',
        },
      ],
      videoCues: [
        'Carregue a mochila com livros ou garrafas de água e passe uma toalha firme pela alça superior.',
        'Segure as pontas da toalha com palmas para cima mantendo os cotovelos colados ao tronco.',
        'Suba esmagando o bíceps por 1 segundo e controle a descida em 3 segundos.',
      ],
    },
  },
];

// --- TREINO C: QUADRÍCEPS, POSTERIOR E CORE ---
export const TREINO_C_EXERCISES: ExerciseItem[] = [
  {
    id: 'agachamento-livre',
    order: 1,
    name: 'Agachamento Livre com Barra',
    shortName: 'Agachamento Livre',
    categoryLabel: 'Membros Inferiores · Composto',
    muscleGroup: 'Quadríceps & Glúteos',
    equipment: 'Barra Olímpica',
    description:
      'Amplitude completa abaixo da paralela com controle excêntrico de 3 segundos para força e volume de membros inferiores.',
    setsCount: 4,
    repsRange: '6 a 8 reps',
    currentLoadLabel: '110 kg atual',
    cadence: '3-1-1',
    rpe: 'RPE 9.0',
    image: ASSETS.barbellBench,
    biomechanics: {
      angle: '90°+',
      angleNote: 'Abaixo da paralela',
      scapula: 'Aduzidas',
      scapulaNote: 'Base firme p/ barra',
      cadence: '3-1-1-0',
      cadenceNote: 'Sem quicar no fundo',
    },
    muscles: [
      { name: 'Quadríceps Femoral', activation: 100, isPrimary: true },
      { name: 'Glúteo Máximo', activation: 86 },
      { name: 'Eretores da Espinha & Core', activation: 64 },
    ],
    mistakes: [
      {
        title: 'Valgo dinâmico (joelhos caindo para dentro)',
        fix: 'Empurre os joelhos na direção da ponta dos pés durante toda a subida.',
      },
      {
        title: 'Tirar os calcanhares do chão',
        fix: 'Distribua o peso no tripé do pé e trabalhe mobilidade de tornozelo.',
      },
    ],
    videoCues: [
      'Inspire profundamente travando o abdômen (bracing) antes de descer.',
      'Flexione quadril e joelhos simultaneamente em 3 segundos.',
      'Suba mantendo o peito alto e empurrando o chão com todo o pé.',
    ],
    sets: [
      { id: 1, prevLabel: '105kg × 8', weight: 108, reps: 8, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 2, prevLabel: '110kg × 6', weight: 110, reps: 7, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 3, prevLabel: '110kg × 6', weight: 110, reps: 6, completed: false, rpeTarget: 'RPE 9.0' },
      { id: 4, prevLabel: '110kg × 6', weight: 110, reps: 6, completed: false, rpeTarget: 'RPE 9.0' },
    ],
    homeAlternative: {
      name: 'Agachamento Pistol Assistido / Skater c/ Mochila',
      shortName: 'Pistol / Skater c/ Carga',
      equipment: 'Mochila Carregada + Apoio Lateral',
      description:
        'Transferir 100% do peso corporal + mochila para uma única perna multiplica a carga relativa, igualando a tensão do agachamento pesado com barra.',
      equivalenceNote:
        'Unilateral de alta demanda: 76 kg + mochila em uma perna equivale à tensão mecânica de ~110–120 kg no agachamento bilateral.',
      setsCount: 4,
      repsRange: '6 a 8 reps/perna',
      currentLoadLabel: 'Unilateral + 10 kg',
      cadence: '3-1-1',
      rpe: 'RPE 9.0',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '90°+',
        angleNote: 'Profundidade máxima controlada',
        scapula: 'Neutra',
        scapulaNote: 'Tronco ligeiramente à frente',
        cadence: '3-1-1-0',
        cadenceNote: 'Pausa 1s embaixo',
      },
      mistakes: [
        {
          title: 'Desabar nos últimos centímetros da descida',
          fix: 'Use o toque leve de uma mão na porta/cadeira apenas para equilibrar e controlar a base.',
        },
        {
          title: 'Deixar o joelho desalinhar para dentro',
          fix: 'Mantenha o joelho sempre apontando para o segundo dedo do pé.',
        },
      ],
      videoCues: [
        'Vista a mochila carregada (ou segure um halter à frente do peito como contrapeso).',
        'Desça em uma perna por 3 segundos até o posterior encostar na panturrilha (ou toque leve do joelho traseiro no Skater).',
        'Empurre o chão com força mantendo o calcanhar colado ao solo.',
      ],
    },
  },
  {
    id: 'afundo-halteres',
    order: 2,
    name: 'Afundo Búlgaro com Halteres',
    shortName: 'Afundo Búlgaro',
    categoryLabel: 'Membros Inferiores · Unilateral',
    muscleGroup: 'Glúteo & Quadríceps',
    equipment: 'Halteres + Banco',
    description:
      'Estabilidade unilateral e alongamento profundo de glúteo e quadríceps sob carga.',
    setsCount: 3,
    repsRange: '10 reps/perna',
    currentLoadLabel: '20 kg cada',
    cadence: '3-1-1',
    rpe: 'RPE 8.5',
    image: ASSETS.inclinePress,
    biomechanics: {
      angle: '90°',
      angleNote: 'Joelho dianteiro estável',
      scapula: 'Estáveis',
      scapulaNote: 'Tronco firme a 15°',
      cadence: '3-1-1-0',
      cadenceNote: 'Pausa 1s no fundo',
    },
    muscles: [
      { name: 'Quadríceps Femoral', activation: 100, isPrimary: true },
      { name: 'Glúteo Máximo & Médio', activation: 92 },
      { name: 'Adutores', activation: 56 },
    ],
    mistakes: [
      {
        title: 'Apoiar peso demais na perna de trás',
        fix: 'Use o banco traseiro apenas para equilíbrio; 85% da força vem da perna da frente.',
      },
      {
        title: 'Passada muito curta levantando o calcanhar',
        fix: 'Ajuste a distância para manter o pé da frente totalmente chapado no chão.',
      },
    ],
    videoCues: [
      'Apoie o peito do pé traseiro sobre o banco.',
      'Desça o joelho de trás em direção ao solo controlando por 3 segundos.',
      'Suba estendendo o quadril e o joelho dianteiro sem travar no topo.',
    ],
    sets: [
      { id: 1, prevLabel: '18kg × 10', weight: 20, reps: 10, completed: false, rpeTarget: 'RPE 8.0' },
      { id: 2, prevLabel: '20kg × 10', weight: 20, reps: 10, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 3, prevLabel: '20kg × 10', weight: 20, reps: 10, completed: false, rpeTarget: 'RPE 9.0' },
    ],
    homeAlternative: {
      name: 'Afundo Búlgaro no Sofá c/ Pausa 2s e Mochila',
      shortName: 'Búlgaro c/ Pausa 2s',
      equipment: 'Sofá / Cadeira + Mochila/Halteres',
      description:
        'Mesma biomecânica do afundo búlgaro de academia usando sofá/cadeira, intensificada por uma pausa isométrica de 2 segundos no ponto mais baixo.',
      equivalenceNote:
        'A pausa isométrica de 2s elimina o reflexo elástico e compensa halteres menores, entregando o mesmo estímulo hipertrófico.',
      setsCount: 3,
      repsRange: '10 a 12 reps/perna',
      currentLoadLabel: 'Mochila + Pausa 2s',
      cadence: '3-2-1',
      rpe: 'RPE 8.5',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '90°',
        angleNote: 'Canela levemente inclinada',
        scapula: 'Estáveis',
        scapulaNote: 'Core contraído',
        cadence: '3-2-1-0',
        cadenceNote: 'Pausa total 2s embaixo',
      },
      mistakes: [
        {
          title: 'Descansar no topo entre as repetições',
          fix: 'Inicie a próxima descida imediatamente para manter tensão metabólica constante.',
        },
        {
          title: 'Desequilibrar lateralmente',
          fix: 'Mantenha os pés na largura do quadril (como trilhos de trem), não em linha única.',
        },
      ],
      videoCues: [
        'Apoie o pé traseiro no sofá ou cadeira firme com a mochila ajustada nas costas.',
        'Desça em 3 segundos e segure imóvel por 2 segundos com o joelho a 2 cm do solo.',
        'Suba em 1 segundo concentrando o empurrão no calcanhar dianteiro.',
      ],
    },
  },
  {
    id: 'stiff-barra',
    order: 3,
    name: 'Stiff / Terra Romeno com Barra',
    shortName: 'Stiff com Barra',
    categoryLabel: 'Cadeia Posterior · Dobradiça de Quadril',
    muscleGroup: 'Isquiotibiais & Glúteos',
    equipment: 'Barra Olímpica',
    description:
      'Dobradiça de quadril com joelhos semieflexionados para máximo alongamento sob carga nos posteriores de coxa.',
    setsCount: 4,
    repsRange: '8 a 10 reps',
    currentLoadLabel: '90 kg atual',
    cadence: '3-1-1',
    rpe: 'RPE 8.5',
    image: ASSETS.barbellBench,
    biomechanics: {
      angle: '15°',
      angleNote: 'Semiflexão fixa nos joelhos',
      scapula: 'Deprimidas',
      scapulaNote: 'Barra colada às coxas',
      cadence: '3-1-1-0',
      cadenceNote: 'Alongamento máximo 1s',
    },
    muscles: [
      { name: 'Isquiotibiais (Posterior de Coxa)', activation: 100, isPrimary: true },
      { name: 'Glúteo Máximo', activation: 85 },
      { name: 'Eretores da Coluna', activation: 68 },
    ],
    mistakes: [
      {
        title: 'Afastar a barra da linha das pernas',
        fix: 'Engaje os dorsais mantendo a barra deslizando rente às coxas e canelas.',
      },
      {
        title: 'Curvar a lombar para tentar descer mais',
        fix: 'Pare a descida assim que o quadril parar de recuar para trás.',
      },
    ],
    videoCues: [
      'Destrave levemente os joelhos e empurre o quadril para trás como se fechasse uma porta.',
      'Desça em 3 segundos sentindo o alongamento intenso nos posteriores.',
      'Contraia os glúteos para retornar à postura vertical sem hiperextender a lombar.',
    ],
    sets: [
      { id: 1, prevLabel: '86kg × 10', weight: 90, reps: 10, completed: false, rpeTarget: 'RPE 8.0' },
      { id: 2, prevLabel: '90kg × 9', weight: 90, reps: 9, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 3, prevLabel: '90kg × 8', weight: 90, reps: 8, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 4, prevLabel: '90kg × 8', weight: 92, reps: 8, completed: false, rpeTarget: 'RPE 9.0' },
    ],
    homeAlternative: {
      name: 'Stiff Unilateral B-Stance + Flexão Nórdica Deslizante',
      shortName: 'Stiff B-Stance + Slide',
      equipment: 'Halter / Mochila + Toalha',
      description:
        'O Stiff em base escalonada (B-Stance) concentra 90% da carga em um posterior por vez, replicando o alongamento sob tensão do Terra Romeno.',
      equivalenceNote:
        'Combinar Stiff unilateral com extensão lenta gera a mesma sobrecarga nos isquiotibiais que 90 kg bilaterais.',
      setsCount: 4,
      repsRange: '8 a 12 reps/perna',
      currentLoadLabel: 'Unilateral + 16 kg',
      cadence: '3-1-1',
      rpe: 'RPE 8.5',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '15°',
        angleNote: 'Joelho ativo semieflexionado',
        scapula: 'Fixas',
        scapulaNote: 'Coluna neutra o tempo todo',
        cadence: '3-1-1-0',
        cadenceNote: 'Pausa 1s no alongamento',
      },
      mistakes: [
        {
          title: 'Abrir o quadril para o lado da perna de apoio',
          fix: 'Mantenha os dois ossos do quadril nivelados e apontando para o chão.',
        },
        {
          title: 'Transferir peso para a perna traseira',
          fix: 'Apoie apenas a ponta do pé traseiro para estabilidade.',
        },
      ],
      videoCues: [
        'Posicione o pé de trás meio passo recuado apenas na ponta dos dedos.',
        'Segure a mochila ou halter junto à perna da frente e empurre o quadril para trás em 3 segundos.',
        'Retorne contraindo o glúteo e o posterior da perna dianteira.',
      ],
    },
  },
  {
    id: 'abdominal-polia',
    order: 4,
    name: 'Abdominal Crunch na Polia Alta',
    shortName: 'Abdominal Polia',
    categoryLabel: 'Core · Flexão Espinhal',
    muscleGroup: 'Reto Abdominal',
    equipment: 'Corda / Polia Alta',
    description:
      'Flexão controlada da coluna torácica sob carga progressiva para hipertrofia dos gomos abdominais.',
    setsCount: 3,
    repsRange: '12 a 15 reps',
    currentLoadLabel: '40 kg polia',
    cadence: '2-1-2',
    rpe: 'RPE 8.5',
    image: ASSETS.workoutHeroBench,
    biomechanics: {
      angle: '90°',
      angleNote: 'Quadril imóvel',
      scapula: 'Enroladas',
      scapulaNote: 'Costelas em direção à pelve',
      cadence: '2-1-2-0',
      cadenceNote: 'Expire todo o ar na contração',
    },
    muscles: [
      { name: 'Reto Abdominal', activation: 100, isPrimary: true },
      { name: 'Oblíquos Externos', activation: 64 },
      { name: 'Transverso do Abdômen', activation: 58 },
    ],
    mistakes: [
      {
        title: 'Sentar nos calcanhares usando o peso do corpo',
        fix: 'Mantenha o quadril fixo e enrole apenas a coluna vertebral.',
      },
      {
        title: 'Puxar a corda com os braços',
        fix: 'Trave as mãos ao lado das têmporas durante todo o movimento.',
      },
    ],
    videoCues: [
      'Ajoelhe-se com a corda travada junto à cabeça.',
      'Expire profundamente enrolando as costelas em direção ao púbis.',
      'Segure 1 segundo no pico e controle a extensão torácica na subida.',
    ],
    sets: [
      { id: 1, prevLabel: '40kg × 15', weight: 40, reps: 15, completed: false, rpeTarget: 'RPE 8.0' },
      { id: 2, prevLabel: '40kg × 14', weight: 40, reps: 14, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 3, prevLabel: '40kg × 12', weight: 40, reps: 13, completed: false, rpeTarget: 'RPE 9.0' },
    ],
    homeAlternative: {
      name: 'Abdominal Canivete Controlado / Hollow Body Rock',
      shortName: 'Canivete / Hollow Body',
      equipment: 'Colchonete (Solo)',
      description:
        'Flexão espinhal com braços estendidos acima da cabeça usando alavanca longa para gerar tensão máxima no reto abdominal sem precisar de polia.',
      equivalenceNote:
        'Braços estendidos atrás da cabeça criam alavanca de alta intensidade equivalente ao crunch com carga no cabo.',
      setsCount: 3,
      repsRange: '12 a 15 reps',
      currentLoadLabel: 'Alavanca Longa (Solo)',
      cadence: '2-1-3',
      rpe: 'RPE 8.5',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '30°',
        angleNote: 'Lombar colada no solo',
        scapula: 'Elevadas',
        scapulaNote: 'Retira escápulas do chão',
        cadence: '2-1-3-0',
        cadenceNote: 'Descida lenta sem arquear',
      },
      mistakes: [
        {
          title: 'Descolar a lombar do colchonete na descida',
          fix: 'Dobre ligeiramente os joelhos se a lombar começar a arquear.',
        },
        {
          title: 'Dar impulso com o pescoço',
          fix: 'Mantenha o queixo afastado do peito e suba fechando as costelas.',
        },
      ],
      videoCues: [
        'Deite de costas pressionando firmemente a lombar contra o solo.',
        'Eleve simultaneamente tronco e pernas expirando todo o ar no topo.',
        'Desça em 3 segundos mantendo tensão constante até quase tocar o solo.',
      ],
    },
  },
];

// --- TREINO CARDIO: ZONA 2 (LISS) & HIIT METABÓLICO ---
export const CARDIO_EXERCISES: ExerciseItem[] = [
  {
    id: 'cardio-esteira-z2',
    order: 1,
    name: 'Caminhada Inclinada Zona 2 (12% · 5 km/h)',
    shortName: 'Esteira Zona 2',
    categoryLabel: 'Cardio Aeróbico · Oxidação Lipídica',
    muscleGroup: 'Sistema Aeróbico & Glúteos',
    equipment: 'Esteira Inclinada',
    description:
      'Protocolo Zona 2 (65–70% FCmáx) sem impacto articular, maximizando o uso de gordura como substrato sem prejudicar a recuperação da musculação.',
    setsCount: 3,
    repsRange: '10 min / bloco',
    currentLoadLabel: 'Inclinação 12% · Z2',
    cadence: 'Contínuo',
    rpe: 'RPE 6.5',
    image: ASSETS.inclinePress,
    biomechanics: {
      angle: '12%',
      angleNote: 'Inclinação sem segurar no painel',
      scapula: 'Neutras',
      scapulaNote: 'Braços soltos em balanço natural',
      cadence: '130–145 bpm',
      cadenceNote: 'Permite falar frases curtas',
    },
    muscles: [
      { name: 'Sistema Cardiorrespiratório (Z2)', activation: 100, isPrimary: true },
      { name: 'Glúteo Máximo & Posterior', activation: 74 },
      { name: 'Panturrilhas', activation: 62 },
    ],
    mistakes: [
      {
        title: 'Segurar nos apoios laterais da esteira',
        fix: 'Reduz em até 35% o gasto calórico. Se ficar difícil, diminua a velocidade em vez de se apoiar.',
      },
      {
        title: 'Transformar Zona 2 em corrida ofegante',
        fix: 'Mantenha o ritmo onde você ainda consegue falar frases curtas sem perder o fôlego.',
      },
    ],
    videoCues: [
      'Ajuste a inclinação entre 10% e 12% e velocidade entre 4.5 e 5.2 km/h.',
      'Mantenha o tronco levemente inclinado à frente a partir dos tornozelos, sem curvar a lombar.',
      'Respire pelo nariz de forma ritmada mantendo frequência constante por 3 blocos de 10 minutos.',
    ],
    sets: [
      { id: 1, prevLabel: '12% × 10min', weight: 12, reps: 10, completed: false, rpeTarget: 'Z2 · RPE 6' },
      { id: 2, prevLabel: '12% × 10min', weight: 12, reps: 10, completed: false, rpeTarget: 'Z2 · RPE 6.5' },
      { id: 3, prevLabel: '12% × 10min', weight: 12, reps: 10, completed: false, rpeTarget: 'Z2 · RPE 7' },
    ],
    homeAlternative: {
      name: 'Step-Up Contínuo em Degrau / Marcha Acelerada (Zona 2)',
      shortName: 'Step-Up Zona 2 (Casa)',
      equipment: 'Degrau / Caixa Baixa ou Solo',
      description:
        'Subida e descida cadenciada em degrau ou banco baixo (ou marcha com elevação de joelhos) mantendo a frequência cardíaca estável em Zona 2.',
      equivalenceNote:
        'Mantém 65–70% da FCmáx e alto recrutamento de glúteos/posterior sem impacto, igualando a esteira inclinada 12%.',
      setsCount: 3,
      repsRange: '10 min / bloco',
      currentLoadLabel: 'Ritmo Contínuo Z2',
      cadence: '130–145 bpm',
      rpe: 'RPE 6.5',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '25 cm',
        angleNote: 'Altura segura do degrau',
        scapula: 'Postura ereta',
        scapulaNote: 'Balanço ativo dos braços',
        cadence: 'Contínuo',
        cadenceNote: 'Alterne a perna líder a cada 2 min',
      },
      mistakes: [
        {
          title: 'Bater o pé com força ao descer do degrau',
          fix: 'Amorteça cada aterrissagem com a ponta do pé para proteger os joelhos.',
        },
        {
          title: 'Parar frequentemente quebrando a Zona 2',
          fix: 'Reduza ligeiramente o ritmo para sustentar os 10 minutos contínuos.',
        },
      ],
      videoCues: [
        'Use um degrau firme de 20–30 cm (ou faça marcha rápida no lugar com elevação de joelhos).',
        'Apoie o pé inteiro no degrau ao subir e estenda o quadril no topo.',
        'Mantenha o ritmo constante por 10 minutos com 60s de hidratação entre blocos.',
      ],
    },
  },
  {
    id: 'cardio-bike-hiit',
    order: 2,
    name: 'Bike Sprint HIIT (30s Forte / 60s Leve)',
    shortName: 'Bike Sprint HIIT',
    categoryLabel: 'Cardio Anaeróbico · EPOC & Queima',
    muscleGroup: 'VO2 Máx & Quadríceps',
    equipment: 'Bike Ergométrica / Air Bike',
    description:
      'Tiros curtos de alta potência alternados com recuperação ativa para elevar VO2 máx e gasto energético pós-treino (EPOC).',
    setsCount: 6,
    repsRange: '30s ON / 60s OFF',
    currentLoadLabel: 'Resistência Alta · Z4',
    cadence: '30s / 60s',
    rpe: 'RPE 9.0',
    image: ASSETS.workoutHeroBench,
    biomechanics: {
      angle: '25°',
      angleNote: 'Leve flexão no ponto baixo',
      scapula: 'Relaxadas',
      scapulaNote: 'Sem tensionar pescoço',
      cadence: '95+ rpm',
      cadenceNote: 'Potência máxima nos 30s',
    },
    muscles: [
      { name: 'Potência Anaeróbica (VO2 Máx)', activation: 100, isPrimary: true },
      { name: 'Quadríceps Femoral', activation: 86 },
      { name: 'Glúteos & Isquiotibiais', activation: 70 },
    ],
    mistakes: [
      {
        title: 'Pedalar sem carga girando em falso',
        fix: 'Use resistência suficiente para exigir força real a cada pedalada durante os 30s.',
      },
      {
        title: 'Parar completamente nos 60s de pausa',
        fix: 'Continue pedalando bem leve para acelerar a remoção de lactato.',
      },
    ],
    videoCues: [
      'Aqueça 3 minutos leves antes do primeiro tiro.',
      'Aumente a carga e acelere ao máximo por 30 segundos mantendo o core travado.',
      'Reduza a resistência e gire solto por 60 segundos antes do próximo tiro.',
    ],
    sets: [
      { id: 1, prevLabel: 'Nv 14 × 30s', weight: 14, reps: 30, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 2, prevLabel: 'Nv 14 × 30s', weight: 14, reps: 30, completed: false, rpeTarget: 'RPE 8.5' },
      { id: 3, prevLabel: 'Nv 15 × 30s', weight: 15, reps: 30, completed: false, rpeTarget: 'RPE 9.0' },
      { id: 4, prevLabel: 'Nv 15 × 30s', weight: 15, reps: 30, completed: false, rpeTarget: 'RPE 9.0' },
      { id: 5, prevLabel: 'Nv 15 × 30s', weight: 15, reps: 30, completed: false, rpeTarget: 'RPE 9.0' },
      { id: 6, prevLabel: 'Nv 15 × 30s', weight: 15, reps: 30, completed: false, rpeTarget: 'RPE 9.5' },
    ],
    homeAlternative: {
      name: 'Mountain Climber Explosivo + Polichinelo (30s ON / 60s OFF)',
      shortName: 'HIIT Climber (Casa)',
      equipment: 'Peso Corporal (Colchonete)',
      description:
        'Intervalado de alta intensidade no solo combinando escalador rápido com recuperação ativa em marcha leve, atingindo o mesmo pico cardiovascular da bike.',
      equivalenceNote:
        'Atinge 85–90% da FCmáx com baixíssimo impacto articular, gerando resposta metabólica e EPOC equivalentes ao sprint na bike.',
      setsCount: 6,
      repsRange: '30s ON / 60s OFF',
      currentLoadLabel: 'Alta Cadência · Z4',
      cadence: '30s / 60s',
      rpe: 'RPE 9.0',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '0°',
        angleNote: 'Ombros sobre os punhos',
        scapula: 'Protraídas',
        scapulaNote: 'Quadril estável sem saltar',
        cadence: 'Máxima',
        cadenceNote: 'Joelhos rápidos ao peito',
      },
      mistakes: [
        {
          title: 'Subir o quadril muito alto durante o escalador',
          fix: 'Mantenha o alinhamento de prancha alta com abdômen firme.',
        },
        {
          title: 'Prender a respiração durante os 30s',
          fix: 'Mantenha expirações curtas e ritmadas a cada duas passadas.',
        },
      ],
      videoCues: [
        'Posicione as mãos firmes no solo na linha dos ombros.',
        'Traga os joelhos alternadamente em alta velocidade por 30 segundos.',
        'Levante e caminhe leve no ambiente durante os 60 segundos de recuperação ativa.',
      ],
    },
  },
  {
    id: 'cardio-escada-met',
    order: 3,
    name: 'Simulador de Escada / Remo Ergômetro',
    shortName: 'Escada / Remo Metabólico',
    categoryLabel: 'Condicionamento · Gasto Calórico Alto',
    muscleGroup: 'Cadeia Posterior & Core',
    equipment: 'Escada / Remo',
    description:
      'Bloco de densidade aeróbica moderada-alta que combina alto gasto calórico por minuto com fortalecimento de glúteos e costas.',
    setsCount: 3,
    repsRange: '4 min / bloco',
    currentLoadLabel: 'Nível 8 · Ritmo Firme',
    cadence: '4 min ON / 90s OFF',
    rpe: 'RPE 8.0',
    image: ASSETS.barbellBench,
    biomechanics: {
      angle: '10°',
      angleNote: 'Coluna neutra e peito alto',
      scapula: 'Estáveis',
      scapulaNote: 'Sem se pendurar no corrimão',
      cadence: 'Constante',
      cadenceNote: 'Passada cheia no degrau',
    },
    muscles: [
      { name: 'Glúteos & Quadríceps', activation: 100, isPrimary: true },
      { name: 'Sistema Cardiorrespiratório (Z3)', activation: 90 },
      { name: 'Panturrilhas & Core', activation: 68 },
    ],
    mistakes: [
      {
        title: 'Apoiar o peso do tronco sobre os braços no corrimão',
        fix: 'Toque apenas com a ponta dos dedos se precisar de equilíbrio.',
      },
      {
        title: 'Pisar só na ponta dos pés',
        fix: 'Apoie o pé inteiro no degrau para acionar mais glúteos e gastar mais energia.',
      },
    ],
    videoCues: [
      'Escolha um ritmo sustentável para 4 minutos contínuos sem quebrar a postura.',
      'Empurre pelo calcanhar a cada degrau mantendo a respiração cadenciada.',
      'Recupere 90 segundos em ritmo leve entre os blocos.',
    ],
    sets: [
      { id: 1, prevLabel: 'Nv 8 × 4min', weight: 8, reps: 4, completed: false, rpeTarget: 'RPE 7.5' },
      { id: 2, prevLabel: 'Nv 8 × 4min', weight: 8, reps: 4, completed: false, rpeTarget: 'RPE 8.0' },
      { id: 3, prevLabel: 'Nv 9 × 4min', weight: 9, reps: 4, completed: false, rpeTarget: 'RPE 8.5' },
    ],
    homeAlternative: {
      name: 'Swing com Mochila / Agachamento Sombra Contínuo',
      shortName: 'Swing Mochila / Shadow',
      equipment: 'Mochila Carregada (8–12 kg)',
      description:
        'Circuito metabólico alternando 40s de swing de quadril com mochila (ou agachamento ritmado) e 20s de deslocamento lateral, sustentando alta demanda calórica.',
      equivalenceNote:
        'Recruta grandes grupos musculares simultaneamente (glúteos, posterior e core), alcançando gasto de 10–12 kcal/min igual à escada.',
      setsCount: 3,
      repsRange: '4 min / bloco',
      currentLoadLabel: 'Mochila 10 kg · Ritmo Z3',
      cadence: '40s / 20s × 4',
      rpe: 'RPE 8.0',
      image: ASSETS.homePushup,
      biomechanics: {
        angle: '45°',
        angleNote: 'Dobradiça de quadril explosiva',
        scapula: 'Encaixadas',
        scapulaNote: 'Lombar sempre neutra',
        cadence: 'Dinâmica',
        cadenceNote: 'Impulso vem do quadril, não dos braços',
      },
      mistakes: [
        {
          title: 'Levantar a mochila com a força dos ombros',
          fix: 'Projete o quadril para frente com contração firme dos glúteos.',
        },
        {
          title: 'Curvar a lombar ao descer a mochila',
          fix: 'Mantenha o peito aberto e abdômen contraído a cada repetição.',
        },
      ],
      videoCues: [
        'Segure a alça superior da mochila firme com as duas mãos.',
        'Empurre o quadril para trás e estenda com potência até a mochila subir à linha do peito.',
        'Mantenha o fluxo contínuo por 4 minutos e descanse 90 segundos.',
      ],
    },
  },
];

function buildHomeSplit(
  id: string,
  code: string,
  title: string,
  shortTitle: string,
  description: string,
  badgeLabel: string,
  rpe: string,
  durationMin: number,
  calories: number,
  sourceExercises: ExerciseItem[],
  category: WorkoutCategory = 'forca'
): WorkoutSplit {
  return {
    id,
    code,
    mode: 'home',
    category,
    title,
    shortTitle,
    description,
    focusLabel: category === 'cardio' ? 'Cardio em Casa' : 'Equivalente Casa',
    badgeLabel,
    rpe,
    durationMin,
    calories,
    periodizationLabel: 'Periodização Semana 4',
    heroImage: ASSETS.homePushup,
    exercises: sourceExercises.map((ex, idx) => ({
      ...ex,
      order: idx + 1,
      usingHomeVariant: true,
    })),
  };
}

export const INITIAL_WORKOUTS: WorkoutSplit[] = [
  // GYM SPLITS
  {
    id: 'treino-a-gym',
    code: 'Treino A',
    mode: 'gym',
    category: 'forca',
    title: 'Treino A — Peito, Ombros e Tríceps',
    shortTitle: 'Treino A · Peitoral & Tríceps',
    description: 'Ênfase em volume progressivo e tempo sob tensão para cadeia anterior.',
    focusLabel: 'Foco Hipertrofia',
    badgeLabel: 'Equipamento Livre',
    rpe: '8.5',
    durationMin: 45,
    calories: 420,
    periodizationLabel: 'Periodização Semana 4',
    heroImage: ASSETS.workoutHeroBench,
    exercises: TREINO_A_EXERCISES,
  },
  {
    id: 'treino-b-gym',
    code: 'Treino B',
    mode: 'gym',
    category: 'forca',
    title: 'Treino B — Costas, Posterior e Bíceps',
    shortTitle: 'Treino B · Dorsais & Bíceps',
    description:
      'Trações verticais e remadas pesadas com foco em espessura dorsal e pico de bíceps.',
    focusLabel: 'Força & Densidade',
    badgeLabel: 'Barra & Polia',
    rpe: '8.5',
    durationMin: 50,
    calories: 450,
    periodizationLabel: 'Periodização Semana 4',
    heroImage: ASSETS.barbellBench,
    exercises: TREINO_B_EXERCISES,
  },
  {
    id: 'treino-c-gym',
    code: 'Treino C',
    mode: 'gym',
    category: 'forca',
    title: 'Treino C — Quadríceps, Posterior e Core',
    shortTitle: 'Treino C · Pernas & Core',
    description:
      'Agachamento livre com progressão de carga e trabalho unilateral estabilizador.',
    focusLabel: 'Potência Inferior',
    badgeLabel: 'Rack & Livre',
    rpe: '9.0',
    durationMin: 55,
    calories: 510,
    periodizationLabel: 'Periodização Semana 4',
    heroImage: ASSETS.inclinePress,
    exercises: TREINO_C_EXERCISES,
  },
  {
    id: 'treino-cardio-gym',
    code: 'Cardio Z2 + HIIT',
    mode: 'gym',
    category: 'cardio',
    title: 'Cardio Emagrecimento — Zona 2 & HIIT',
    shortTitle: 'Cardio · Zona 2 & HIIT',
    description:
      'Protocolo combinado de oxidação lipídica (esteira inclinada Z2) + tiros de alta potência (EPOC) preservando a musculatura.',
    focusLabel: 'Queima de Gordura',
    badgeLabel: 'Zona 2 & HIIT',
    rpe: '7.5',
    durationMin: 38,
    calories: 480,
    periodizationLabel: 'Protocolo Emagrecimento',
    heroImage: ASSETS.inclinePress,
    exercises: CARDIO_EXERCISES,
  },

  // 1-TO-1 MATCHED HOME SPLITS (Equal Intensity & Stimulus)
  buildHomeSplit(
    'treino-a-home',
    'Treino A (Casa)',
    'Treino A Casa — Peito, Ombros e Tríceps',
    'Treino A Casa · Empurrar',
    'Equivalentes biomecânicos de alta intensidade em casa para cada exercício do Treino A.',
    'Casa / Halteres',
    '8.5',
    42,
    395,
    TREINO_A_EXERCISES,
    'forca'
  ),
  buildHomeSplit(
    'treino-b-home',
    'Treino B (Casa)',
    'Treino B Casa — Costas, Posterior e Bíceps',
    'Treino B Casa · Puxar',
    'Puxadas, remadas invertidas e isolados com mochila/toalha no mesmo estímulo do Treino B.',
    'Peso Corporal & Mochila',
    '8.5',
    45,
    410,
    TREINO_B_EXERCISES,
    'forca'
  ),
  buildHomeSplit(
    'treino-c-home',
    'Treino C (Casa)',
    'Treino C Casa — Quadríceps, Posterior e Core',
    'Treino C Casa · Pernas & Core',
    'Sobrecarga unilateral, pausas isométricas e alavanca longa replicando a força do Treino C.',
    'Unilateral & Carga Livre',
    '9.0',
    48,
    460,
    TREINO_C_EXERCISES,
    'forca'
  ),
  buildHomeSplit(
    'treino-cardio-home',
    'Cardio Casa',
    'Cardio Casa — Zona 2 & HIIT Metabólico',
    'Cardio Casa · Queima',
    'Step-up cadenciado, escalador HIIT e swing com mochila replicando o gasto calórico da esteira, bike e escada.',
    'Sem Aparelhos',
    '7.5',
    35,
    440,
    CARDIO_EXERCISES,
    'cardio'
  ),
];

export const INITIAL_USER_PROFILE: UserProfile = {
  fullName: 'Lucas Costa',
  firstName: 'Lucas',
  email: 'lucas.costa@pulsefit.app',
  age: 29,
  sex: 'masculino',
  heightCm: 178,
  goal: 'Recomposição Corporal',
  targetWeightKg: 74.0,
  targetBodyFatPct: 12.0,
  dailyWaterGoalLiters: 3.0,
  weeklyWorkoutGoal: 5,
  weeklyMinutesGoal: 200,
  activityLevel: 'moderado',
  calorieAdjustmentKcal: -400,
  proteinPerKg: 2.0,
  dailyStepsGoal: 8500,
  avatarUrl: ASSETS.progressAfter,
};

const PT_MONTHS = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

function daysAgoDate(daysAgo: number): Date {
  const d = new Date();
  d.setHours(8, 30, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d;
}

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatShortPtDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return isoDate;
  const [, m, d] = parts;
  return `${d} ${PT_MONTHS[(m - 1) % 12] ?? ''}`.trim();
}

function makeSeedMeasurement(
  id: string,
  daysAgo: number,
  overrides: Partial<BodyMeasurement>
): BodyMeasurement {
  const d = daysAgoDate(daysAgo);
  const isoDate = toIsoDate(d);
  const shortDate = formatShortPtDate(isoDate);
  return {
    id,
    isoDate,
    dateLabel: `${shortDate} · 08:30`,
    shortDate,
    weightKg: 76.4,
    bodyFatPct: 14.8,
    leanMassKg: 65.1,
    skeletalMusclePct: 48.2,
    waterPct: 59.4,
    visceralFat: 4,
    bmrKcal: 1845,
    boneMassKg: 3.4,
    metabolicAge: 25,
    proteinPct: 19.6,
    subcutaneousFatPct: 12.4,
    neckCm: 38.5,
    shouldersCm: 118.0,
    chestCm: 102.0,
    waistCm: 81.5,
    abdomenCm: 83.2,
    hipsCm: 97.0,
    bicepsRightCm: 38.0,
    bicepsLeftCm: 38.0,
    forearmRightCm: 30.8,
    forearmLeftCm: 30.5,
    thighRightCm: 58.0,
    thighLeftCm: 58.0,
    calfRightCm: 37.8,
    calfLeftCm: 37.8,
    extraMeasures: [],
    photos: {
      front: ASSETS.progressAfter,
    },
    notes: '',
    mood: 'alta',
    ...overrides,
  };
}

export const INITIAL_MEASUREMENTS: BodyMeasurement[] = [
  makeSeedMeasurement('med-current', 2, {
    weightKg: 76.4,
    bodyFatPct: 14.8,
    leanMassKg: 65.1,
    skeletalMusclePct: 48.2,
    waterPct: 59.4,
    visceralFat: 4,
    bmrKcal: 1845,
    boneMassKg: 3.4,
    metabolicAge: 25,
    proteinPct: 19.6,
    subcutaneousFatPct: 12.4,
    waistCm: 81.5,
    abdomenCm: 83.2,
    chestCm: 102.0,
    bicepsRightCm: 38.0,
    bicepsLeftCm: 38.0,
    photos: { front: ASSETS.progressAfter },
    notes: 'Retenção líquida reduzida pela manhã, força subindo no supino.',
    mood: 'alta',
  }),
  makeSeedMeasurement('med-21d', 21, {
    weightKg: 77.3,
    bodyFatPct: 15.5,
    leanMassKg: 64.9,
    skeletalMusclePct: 47.8,
    waterPct: 59.0,
    visceralFat: 5,
    bmrKcal: 1835,
    metabolicAge: 26,
    proteinPct: 19.3,
    subcutaneousFatPct: 13.1,
    waistCm: 82.4,
    abdomenCm: 84.1,
    chestCm: 101.6,
    bicepsRightCm: 37.8,
    bicepsLeftCm: 37.8,
    photos: { front: ASSETS.progressAfter },
    notes: 'Boa aderência à dieta e progressão consistente de cargas.',
    mood: 'alta',
  }),
  makeSeedMeasurement('med-52d', 52, {
    weightKg: 78.5,
    bodyFatPct: 16.4,
    leanMassKg: 64.5,
    skeletalMusclePct: 47.2,
    waterPct: 58.6,
    visceralFat: 5,
    bmrKcal: 1820,
    metabolicAge: 27,
    proteinPct: 19.0,
    subcutaneousFatPct: 13.9,
    waistCm: 83.6,
    abdomenCm: 85.4,
    chestCm: 101.2,
    bicepsRightCm: 37.5,
    bicepsLeftCm: 37.4,
    photos: { front: ASSETS.progressBefore },
    notes: 'Início do bloco de hipertrofia com controle de cadência.',
    mood: 'moderada',
  }),
  makeSeedMeasurement('med-86d', 86, {
    weightKg: 79.6,
    bodyFatPct: 17.2,
    leanMassKg: 64.0,
    skeletalMusclePct: 46.5,
    waterPct: 58.1,
    visceralFat: 6,
    bmrKcal: 1805,
    metabolicAge: 28,
    proteinPct: 18.7,
    subcutaneousFatPct: 14.6,
    waistCm: 84.9,
    abdomenCm: 86.8,
    chestCm: 100.8,
    bicepsRightCm: 37.2,
    bicepsLeftCm: 37.1,
    photos: { front: ASSETS.progressBefore },
    notes: 'Avaliação trimestral de referência.',
    mood: 'moderada',
  }),
  makeSeedMeasurement('med-165d', 165, {
    weightKg: 82.1,
    bodyFatPct: 19.1,
    leanMassKg: 63.2,
    skeletalMusclePct: 45.4,
    waterPct: 57.2,
    visceralFat: 7,
    bmrKcal: 1785,
    metabolicAge: 30,
    proteinPct: 18.2,
    subcutaneousFatPct: 16.2,
    waistCm: 87.6,
    abdomenCm: 89.5,
    chestCm: 100.0,
    bicepsRightCm: 36.8,
    bicepsLeftCm: 36.7,
    photos: { front: ASSETS.progressBefore },
    notes: 'Marco inicial de recomposição corporal.',
    mood: 'moderada',
  }),
];

export const INITIAL_MEASUREMENT: BodyMeasurement = INITIAL_MEASUREMENTS[0];

function makeSeedSession(
  id: string,
  daysAgo: number,
  workoutId: string,
  workoutCode: string,
  workoutTitle: string,
  mode: 'gym' | 'home',
  durationMinutes: number,
  totalVolumeKg: number,
  completedSets: number,
  totalSets: number,
  newPrs: string[] = []
): WorkoutSessionLog {
  const d = daysAgoDate(daysAgo);
  d.setHours(18, 45, 0, 0);
  const short = formatShortPtDate(toIsoDate(d));
  return {
    id,
    workoutId,
    workoutCode,
    workoutTitle,
    mode,
    completedAt: d.toISOString(),
    dateLabel: `${short} · 18:45`,
    durationMinutes,
    totalVolumeKg,
    completedSets,
    totalSets,
    newPrs,
    exercises: [],
  };
}

export const INITIAL_WORKOUT_HISTORY: WorkoutSessionLog[] = [
  makeSeedSession(
    'sess-1',
    1,
    'treino-c-gym',
    'Treino C',
    'Treino C — Quadríceps, Posterior e Core',
    'gym',
    52,
    8460,
    14,
    14
  ),
  makeSeedSession(
    'sess-2',
    2,
    'treino-b-gym',
    'Treino B',
    'Treino B — Costas, Posterior e Bíceps',
    'gym',
    46,
    6840,
    14,
    14
  ),
  makeSeedSession(
    'sess-3',
    3,
    'treino-a-home',
    'Treino A (Casa)',
    'Treino A Casa — Peito, Ombros e Tríceps',
    'home',
    41,
    5120,
    16,
    18
  ),
  makeSeedSession(
    'sess-4',
    4,
    'treino-a-gym',
    'Treino A',
    'Treino A — Peito, Ombros e Tríceps',
    'gym',
    45,
    7320,
    18,
    18,
    ['Supino Reto Barra · 82 kg']
  ),
  makeSeedSession(
    'sess-5',
    5,
    'treino-c-home',
    'Treino C (Casa)',
    'Treino C Casa — Quadríceps, Posterior e Core',
    'home',
    44,
    5980,
    13,
    14
  ),
];

export const INITIAL_PRS: PersonalRecord[] = [
  {
    id: 'pr-supino',
    exerciseId: 'supino-barra',
    exercise: 'Supino Reto Barra',
    context: 'Série Pesada (8 reps)',
    value: 82,
    unit: 'kg',
    delta: 'Novo PR',
    isNew: true,
    icon: 'fitness_center',
  },
  {
    id: 'pr-agachamento',
    exerciseId: 'agachamento-livre',
    exercise: 'Agachamento Livre',
    context: 'Série Pesada (6 reps)',
    value: 110,
    unit: 'kg',
    delta: 'Estável',
    isNew: false,
    icon: 'airline_seat_legroom_extra',
  },
  {
    id: 'pr-supino-halteres',
    exerciseId: 'supino-halteres',
    exercise: 'Supino Reto c/ Halteres',
    context: '10 reps · cada halter',
    value: 26,
    unit: 'kg',
    delta: '+2 kg',
    isNew: false,
    icon: 'sports_gymnastics',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Treino A liberado para hoje',
    body: 'Periodização Semana 4: todos os exercícios contam com equivalente de mesma intensidade para casa.',
    time: '08:00',
    read: false,
  },
  {
    id: 'n2',
    title: 'Balança PulseScale Pro sincronizada',
    body: 'Última leitura importada: 76.4 kg · 14.8% de gordura.',
    time: 'Há 2 dias',
    read: true,
  },
  {
    id: 'n3',
    title: 'Novo Recorde Pessoal registrado',
    body: 'Você atingiu 82 kg no Supino Reto Barra.',
    time: 'Há 4 dias',
    read: true,
  },
];

function makeDailySeed(
  daysAgo: number,
  steps: number,
  caloriesConsumed: number,
  proteinGrams: number,
  quickWeightKg: number,
  sleepHours: number,
  hungerLevel: DailyCheckIn['hungerLevel']
): DailyCheckIn {
  const isoDate = toIsoDate(daysAgoDate(daysAgo));
  return {
    isoDate,
    steps,
    caloriesConsumed,
    proteinGrams,
    quickWeightKg,
    sleepHours,
    hungerLevel,
  };
}

export const INITIAL_DAILY_LOGS: Record<string, DailyCheckIn> = [
  makeDailySeed(0, 5400, 1420, 108, 76.2, 7.5, 'controlada'),
  makeDailySeed(1, 9100, 2240, 156, 76.3, 7.8, 'controlada'),
  makeDailySeed(2, 8650, 2180, 152, 76.4, 7.2, 'moderada'),
  makeDailySeed(3, 7900, 2290, 148, 76.6, 6.8, 'moderada'),
  makeDailySeed(4, 9800, 2150, 160, 76.5, 8.0, 'controlada'),
  makeDailySeed(5, 8200, 2320, 145, 76.7, 7.4, 'moderada'),
  makeDailySeed(6, 7400, 2260, 150, 76.8, 7.5, 'controlada'),
].reduce<Record<string, DailyCheckIn>>((acc, item) => {
  acc[item.isoDate] = item;
  return acc;
}, {});
