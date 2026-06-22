import { BAGUA_DATA, normalizeBaguaNumber, normalizeLineNumber } from '../constants';
import { DivinationResult, HexagramData, Trigram } from '../types';
import { SIXTY_FOUR_HEXAGRAMS } from './hexagramData';

/**
 * Constructs a hexagram from upper and lower trigrams.
 */
const createHexagram = (upperId: number, lowerId: number): HexagramData => {
  const normUpper = normalizeBaguaNumber(upperId);
  const normLower = normalizeBaguaNumber(lowerId);

  const upperTri = BAGUA_DATA[normUpper];
  const lowerTri = BAGUA_DATA[normLower];

  // Combine lines: Lower trigram is lines 1,2,3. Upper is lines 4,5,6.
  const lines = [...lowerTri.lines, ...upperTri.lines];

  const info = SIXTY_FOUR_HEXAGRAMS[normUpper]?.[normLower];

  return {
    upper: upperTri,
    lower: lowerTri,
    lines,
    chineseName: info?.name || `${upperTri.chineseName}${lowerTri.chineseName}`,
    fullName: info?.fullName || `${upperTri.chineseName}${lowerTri.chineseName}卦`,
    guaCi: info?.guaCi || '吉无咎。',
    description: info?.description || '此卦吉祥，顺其自然。',
  };
};

/**
 * Finds the trigram that matches a set of 3 lines.
 */
const findTrigramByLines = (lines: number[]): Trigram => {
    // lines is [bottom, mid, top]
    // Simple exhaustive search over BAGUA_DATA
    const found = Object.values(BAGUA_DATA).find(t => 
        t.lines[0] === lines[0] && 
        t.lines[1] === lines[1] && 
        t.lines[2] === lines[2]
    );
    return found || BAGUA_DATA[1]; // Default to Qian if error
};

/**
 * Main Plum Blossom Calculation Logic
 */
export const calculateDivination = (
  num1: number, 
  num2: number, 
  num3: number
): DivinationResult => {
  // 1. Ben Gua (Original Hexagram)
  const upperVal = num1;
  const lowerVal = num2;
  const movingLineRaw = num3;

  const benGua = createHexagram(upperVal, lowerVal);

  // 2. Hu Gua (Mutual Hexagram)
  // Lower Trigram is formed by lines 2, 3, 4 of Original
  // Upper Trigram is formed by lines 3, 4, 5 of Original
  // Note: Lines array is 0-indexed.
  // Original Lines: [0, 1, 2, 3, 4, 5]
  // Line 2 (index 1), Line 3 (index 2), Line 4 (index 3)
  const huLowerLines = [benGua.lines[1], benGua.lines[2], benGua.lines[3]];
  const huUpperLines = [benGua.lines[2], benGua.lines[3], benGua.lines[4]];

  const huLowerTri = findTrigramByLines(huLowerLines);
  const huUpperTri = findTrigramByLines(huUpperLines);

  const huGua = createHexagram(huUpperTri.id, huLowerTri.id);

  // 3. Bian Gua (Changed Hexagram)
  // Flip the moving line.
  const movingLineIndex = normalizeLineNumber(movingLineRaw); // 1-6
  const lineArrayIndex = movingLineIndex - 1; // 0-5

  const bianLines = [...benGua.lines];
  bianLines[lineArrayIndex] = bianLines[lineArrayIndex] === 1 ? 0 : 1;

  // Reconstruct Upper/Lower based on new lines
  const bianLowerLines = [bianLines[0], bianLines[1], bianLines[2]];
  const bianUpperLines = [bianLines[3], bianLines[4], bianLines[5]];

  const bianLowerTri = findTrigramByLines(bianLowerLines);
  const bianUpperTri = findTrigramByLines(bianUpperLines);

  const bianGua = createHexagram(bianUpperTri.id, bianLowerTri.id);

  return {
    benGua,
    huGua,
    bianGua,
    movingLineIndex
  };
};

/**
 * Gets the Five Elements of a trigram by its name
 */
export const getTrigramElementSymbol = (name: string): string => {
  switch (name) {
    case 'Qian':
    case 'Dui':
      return '金';
    case 'Li':
      return '火';
    case 'Zhen':
    case 'Xun':
      return '木';
    case 'Kan':
      return '水';
    case 'Gen':
    case 'Kun':
      return '土';
    default:
      return '金';
  }
};

/**
 * Gets the detailed meaning and nature representation of a trigram
 */
export const getTrigramMeaning = (name: string): string => {
  switch (name) {
    case 'Qian':
      return '代表刚健、领袖、父亲、头部，象征天，充满创始和不屈不挠的劲头。';
    case 'Dui':
      return '代表喜悦、少女、口舌、交际，象征泽，有滋润万物、温和游玩之功用。';
    case 'Li':
      return '代表光明、中女、眼目、文采，象征火，代表美丽绚烂但需依附和持守。';
    case 'Zhen':
      return '代表震动、长男、足步、威严，象征雷，代表震惊、奋发与生机勃勃。';
    case 'Xun':
      return '代表温和、长女、顺从、风行，象征风，代表无孔不入、温顺而多变的渗透。';
    case 'Kan':
      return '代表艰险、中男、双耳、智慧，象征水，代表深邃、陷溺与随遇而安。';
    case 'Gen':
      return '代表静止、少男、双手、笃实，象征山，代表坚守本位、知止而笃行。';
    case 'Kun':
      return '代表柔顺、母亲、脾胃、承载，象征地，代表包容、默默孕育和无私奉献。';
    default:
      return '';
  }
};

export interface DoubleHourInfo {
  name: string;
  index: number; // 1-12
  timeRange: string;
  zodiac: string;
}

/**
 * Calculates current Chinese double hour (时辰) info
 */
export const getCurrentDoubleHourInfo = (): DoubleHourInfo => {
  const hour = new Date().getHours();
  if (hour >= 23 || hour < 1) return { name: '子时', index: 1, timeRange: '23:00 - 01:00', zodiac: '鼠' };
  if (hour >= 1 && hour < 3) return { name: '丑时', index: 2, timeRange: '01:00 - 03:00', zodiac: '牛' };
  if (hour >= 3 && hour < 5) return { name: '寅时', index: 3, timeRange: '03:00 - 05:00', zodiac: '虎' };
  if (hour >= 5 && hour < 7) return { name: '卯时', index: 4, timeRange: '05:00 - 07:00', zodiac: '兔' };
  if (hour >= 7 && hour < 9) return { name: '辰时', index: 5, timeRange: '07:00 - 09:00', zodiac: '龙' };
  if (hour >= 9 && hour < 11) return { name: '巳时', index: 6, timeRange: '09:00 - 11:00', zodiac: '蛇' };
  if (hour >= 11 && hour < 13) return { name: '午时', index: 7, timeRange: '11:00 - 13:00', zodiac: '马' };
  if (hour >= 13 && hour < 15) return { name: '未时', index: 8, timeRange: '13:00 - 15:00', zodiac: '羊' };
  if (hour >= 15 && hour < 17) return { name: '申时', index: 9, timeRange: '15:00 - 17:00', zodiac: '猴' };
  if (hour >= 17 && hour < 19) return { name: '酉时', index: 10, timeRange: '17:00 - 19:00', zodiac: '鸡' };
  if (hour >= 19 && hour < 21) return { name: '戌时', index: 11, timeRange: '19:00 - 21:00', zodiac: '狗' };
  return { name: '亥时', index: 12, timeRange: '21:00 - 23:00', zodiac: '猪' };
};

export interface FlowAnalysisResult {
  tiGuaSymbol: string;
  tiGuaElement: string;
  tiGuaNature: string;
  yongGuaSymbol: string;
  yongGuaElement: string;
  yongGuaNature: string;
  bodyUseType: '比和' | '用生体' | '体克用' | '体生用' | '用克体';
  bodyUseTitle: string;
  description: string;
}

/**
 * Derives Body-Use interaction and Five Elements flow narration
 */
export const getElementsFlow = (
  upper: Trigram,
  lower: Trigram,
  movingLineIndex: number
): FlowAnalysisResult => {
  const isLowerYong = movingLineIndex >= 1 && movingLineIndex <= 3;
  
  const ti = isLowerYong ? upper : lower;
  const yong = isLowerYong ? lower : upper;
  
  const E_ti = getTrigramElementSymbol(ti.name);
  const E_yong = getTrigramElementSymbol(yong.name);
  
  let bodyUseType: '比和' | '用生体' | '体克用' | '体生用' | '用克体' = '比和';
  let bodyUseTitle = '';
  let description = '';
  
  const isGenerates = (u: string, v: string) => {
    return (u === '金' && v === '水') ||
           (u === '水' && v === '木') ||
           (u === '木' && v === '火') ||
           (u === '火' && v === '土') ||
           (u === '土' && v === '金');
  };
  
  const isOvercomes = (u: string, v: string) => {
    return (u === '金' && v === '木') ||
           (u === '木' && v === '土') ||
           (u === '土' && v === '水') ||
           (u === '水' && v === '火') ||
           (u === '火' && v === '金');
  };
  
  if (E_ti === E_yong) {
    bodyUseType = '比和';
    bodyUseTitle = '体用比和';
    description = `体卦（${ti.chineseName}属${E_ti}）与用卦（${yong.chineseName}属${E_yong}）同气连枝。象征内外调和、谋事多得同仁相帮。在五行走向中属于求同存异的平稳格局，事情多能稳打稳扎达成，极利双赢，属中上吉局。`;
  } else if (isGenerates(E_yong, E_ti)) {
    bodyUseType = '用生体';
    bodyUseTitle = '用卦生体';
    description = `用卦（${yong.chineseName}属${E_yong}）生体卦（${ti.chineseName}属${E_ti}）。代表外部环境契机、所向往之事会全心全意滋养和成全您自身。这是最具吉祥天恩的走向。不仅谋事格外轻便省心，甚至常有不期而至的奇遇及贵人提携，属大吉之兆。`;
  } else if (isOvercomes(E_ti, E_yong)) {
    bodyUseType = '体克用';
    bodyUseTitle = '体克用卦';
    description = `体卦（${ti.chineseName}属${E_ti}）居高临下，克制并征服了用卦（${yong.chineseName}属${E_yong}）。代表求测之人自身具备绝对的决定力与才智魄力。虽需亲力亲为、花费汗水去压制周遭困难，但结局必然能成、权责在手，属“踏实耕耘、终有大成”之吉向。`;
  } else if (isGenerates(E_ti, E_yong)) {
    bodyUseType = '体生用';
    bodyUseTitle = '体生用卦';
    description = `体卦（${ti.chineseName}属${E_ti}）单方向不断输出损耗，去顺应、生助用卦（${yong.chineseName}属${E_yong}）。代表此事务将消耗您无尽的心志心神、金钱体力，易导致资财外流、出力不讨好。此走向属于“泄元退神”格局，警示您应适时收敛静养，万不可盲目孤注一掷。`;
  } else {
    bodyUseType = '用克体';
    bodyUseTitle = '用克体卦';
    description = `用卦（${yong.chineseName}属${E_yong}）反客为主，迎头迎风克制惩罚了体卦（${ti.chineseName}属${E_ti}）。这是极受掣肘的压抑走向。象征外部条件极其苟刻、正处于迷晦被动的时局，压力巨大、易受无妄干扰。此走向劝导您应当坚壁清野、退避避锋，修心守德以安度此关。`;
  }
  
  return {
    tiGuaSymbol: ti.chineseName,
    tiGuaElement: E_ti,
    tiGuaNature: ti.nature,
    yongGuaSymbol: yong.chineseName,
    yongGuaElement: E_yong,
    yongGuaNature: yong.nature,
    bodyUseType,
    bodyUseTitle,
    description
  };
};

export interface TrigramDetail {
  name: string;        // 乾, 坤
  nature: string;      // 天, 地
  element: string;     // 金, 土
  symbolType: string;  // 乾三连, 坤六断, 震仰盂, 艮覆碗, 离中虚, 坎中满, 兑上缺, 巽下断
  representPeople: string; // 父, 母, etc.
  representBody: string;   // 首, 腹, etc.
  direction: string;       // 西北, 西南
  virtue: string;          // 健, 顺
  preHeavenNumber: number; // 1, 8
}

/**
 * Gets the detailed categories and meanings mapped by TrigramName
 */
export const getTrigramDetails = (name: string): TrigramDetail => {
  switch (name) {
    case 'Qian':
      return {
        name: '乾',
        nature: '天',
        element: '金',
        symbolType: '乾三连 (三个阳爻 ☰)',
        representPeople: '父亲 (君主、领袖、长辈、事业主)',
        representBody: '头部 (骨骼、右脑、大肠、呼吸系统)',
        direction: '西北方 (属于乾金之位，刚毅肃杀)',
        virtue: '刚健 (行健不息、刚直、积极开拓)',
        preHeavenNumber: 1
      };
    case 'Dui':
      return {
        name: '兑',
        nature: '泽',
        element: '金',
        symbolType: '兑上缺 (最上爻为阴 ☱)',
        representPeople: '少女 (小女儿、乐师、播音员、巫医、公关)',
        representBody: '口舌 (牙齿、肺部、喉咙、气管)',
        direction: '正西方 (属于兑金之位，秋收金地)',
        virtue: '喜悦 (沟通交流、和乐、口角纷争、谈吐)',
        preHeavenNumber: 2
      };
    case 'Li':
      return {
        name: '离',
        nature: '火',
        element: '火',
        symbolType: '离中虚 (中间爻为阴 ☲)',
        representPeople: '中女 (二女儿、美人、文人、兵将)',
        representBody: '眼睛 (心脏、血液、小肠、视力部)',
        direction: '正南方 (属于离火之位，夏日光明)',
        virtue: '附丽 (依附外界、光明磊落、外刚内柔)',
        preHeavenNumber: 3
      };
    case 'Zhen':
      return {
        name: '震',
        nature: '雷',
        element: '木',
        symbolType: '震仰盂 (最底爻为阳 ☳)',
        representPeople: '长男 (大儿子、掌权者、武职、发号施令者)',
        representBody: '足部 (肝脏、大腿、神经、左胁)',
        direction: '正东方 (属于震木之位，春季生机)',
        virtue: '奋动 (震惊激发、萌生崛起、威严震怖)',
        preHeavenNumber: 4
      };
    case 'Xun':
      return {
        name: '巽',
        nature: '风',
        element: '木',
        symbolType: '巽下断 (最底爻为阴 ☴)',
        representPeople: '长女 (大女儿、手艺人、商人、传道者、文职)',
        representBody: '股部 (臀部、胆囊、呼吸系统)',
        direction: '东南方 (属于巽木之位，阴木温顺)',
        virtue: '顺入 (风行渗透、温和谦逊、随风摆动)',
        preHeavenNumber: 5
      };
    case 'Kan':
      return {
        name: '坎',
        nature: '水',
        element: '水',
        symbolType: '坎中满 (中间爻为阳 ☵)',
        representPeople: '中男 (二儿子、江湖人士、舟子、冒险者)',
        representBody: '耳朵 (肾脏、泌尿系统、血液系统)',
        direction: '正北方 (属于坎水之位，冬至深陷)',
        virtue: '险陷 (陷中求生、随物成形、深邃机智)',
        preHeavenNumber: 6
      };
    case 'Gen':
      return {
        name: '艮',
        nature: '山',
        element: '土',
        symbolType: '艮覆碗 (最上爻为阳 ☶)',
        representPeople: '少男 (小儿子、卫兵、修道者、门卫)',
        representBody: '手部 (背部、手指、脾胃关节)',
        direction: '东北方 (属于艮土之位，万物冬春终始)',
        virtue: '静止 (坚守本位、知止而止、笃实安稳)',
        preHeavenNumber: 7
      };
    case 'Kun':
      return {
        name: '坤',
        nature: '地',
        element: '土',
        symbolType: '坤六断 (三个阴爻 ☷)',
        representPeople: '母亲 (妇人、臣子、大众、众人劳动者)',
        representBody: '腹部 (脾胃、消化、肌肉、皮肤)',
        direction: '西南方 (属于坤土之位，夏秋厚土)',
        virtue: '柔顺 (包容万物、承载奉献、厚德自修)',
        preHeavenNumber: 8
      };
    default:
      return {
        name: '',
        nature: '',
        element: '',
        symbolType: '',
        representPeople: '',
        representBody: '',
        direction: '',
        virtue: '',
        preHeavenNumber: 0
      };
  }
};

export interface HexagramInternalShengKe {
  relationType: '比和' | '上生下' | '下生上' | '上克下' | '下克上';
  title: string;
  description: string;
}

export const getInternalShengKe = (upperName: string, lowerName: string): HexagramInternalShengKe => {
  const E1 = getTrigramElementSymbol(upperName);
  const E2 = getTrigramElementSymbol(lowerName);

  const isGenerates = (u: string, v: string) => {
    return (u === '金' && v === '水') ||
           (u === '水' && v === '木') ||
           (u === '木' && v === '火') ||
           (u === '火' && v === '土') ||
           (u === '土' && v === '金');
  };

  const isOvercomes = (u: string, v: string) => {
    return (u === '金' && v === '木') ||
           (u === '木' && v === '土') ||
           (u === '土' && v === '水') ||
           (u === '水' && v === '火') ||
           (u === '火' && v === '金');
  };

  if (E1 === E2) {
    return {
      relationType: '比和',
      title: '比和',
      description: `【上下比和，同气同辉】。此卦上下卦皆属于【${E1}】。同类之象，五行不受克制或泄气，气机浑然一体，能量不偏不倚，具有极强的大势凝聚力。`
    };
  } else if (isGenerates(E1, E2)) {
    return {
      relationType: '上生下',
      title: '上生下',
      description: `【上生下，向下生辅】。上卦【${E1}】生下卦【${E2}】。说明大局的外界条件甘愿流耗倾注，无保留地生助和滋养内部之基，气顺而吉。`
    };
  } else if (isGenerates(E2, E1)) {
    return {
      relationType: '下生上',
      title: '下生上',
      description: `【下生上，向上拱托】。下卦【${E2}】生上卦【${E1}】。说明内心或自身根基积极向外出资、生助大局与外界，自身虽损耗但大局能立。`
    };
  } else if (isOvercomes(E1, E2)) {
    return {
      relationType: '上克下',
      title: '上克下',
      description: `【上克下，克煞入根】。上卦【${E1}】克制下卦【${E2}】。高位之势对下层产生极强的统治、征服或压力，说明当前外界客观有巨大的降维克制。`
    };
  } else if (isOvercomes(E2, E1)) {
    return {
      relationType: '下克上',
      title: '下克上',
      description: `【下克上，逆犯相抗】。下卦【${E2}】克制上卦【${E1}】。低位反向顶撞克压高位，说明自身凭借心智魄力正在与外界极不协调的环境相搏开抗。`
    };
  }

  return {
    relationType: '比和',
    title: '比和',
    description: '五行气息流通顺畅。'
  };
};