import { GoogleGenAI, Type } from "@google/genai";
import { DivinationResult, AIInterpretation } from "../types";

const SYSTEM_INSTRUCTION = `
你是一位精通《周易》与天机神数精髓的大师，能够洞察世间吉凶利钝，指点迷津。
你的语言风格应当古朴典雅、神秘深邃、慈悲而富有哲理，能为求问者揭示其开启的“命运之书”中蕴含的天机。
你将收到本卦（现状）、互卦（中途）、变卦（结果）以及动爻的信息，其中包括各单卦对应的象、数、理及五行属性。
请根据这些信息，结合体用生克、五行走向之理，进行详尽的宿命推演。
`;

const getTrigramElement = (name: string): string => {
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

export const getDivinationInterpretation = async (
  result: DivinationResult,
  questionText?: string,
  questionCategory?: string
): Promise<AIInterpretation> => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key missing");
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  const categoryNameMap: Record<string, string> = {
    'general': '综合运势 / 乾坤大局',
    'career': '求财事业 / 生业名利',
    'marriage': '婚姻感情 / 两仪姻缘',
    'health': '身体健康 / 五脏气机',
    'travel': '出行游历 / 走方九境'
  };

  const formattedCategory = questionCategory ? (categoryNameMap[questionCategory] || questionCategory) : '综合运势';

  const prompt = `
    请为求问者开启的"命运之书"卦象进行深入、高深玄妙的解卦与天机引路:
    
    【求问之具体事项 (所问之事)】: ${questionText || '未明确说明，求问综合气数运势'}
    【求问之门类分类 (所问门类)】: ${formattedCategory}
    
    1. 本卦 (当前处境/事物之初): 
       - ${result.benGua.fullName} (${result.benGua.upper.chineseName}${result.benGua.lower.chineseName})
       - 上卦: ${result.benGua.upper.chineseName} (${result.benGua.upper.nature})，五行属【${getTrigramElement(result.benGua.upper.name)}】
       - 下卦: ${result.benGua.lower.chineseName} (${result.benGua.lower.nature})，五行属【${getTrigramElement(result.benGua.lower.name)}】
       - 原始卦辞: ${result.benGua.guaCi}
       - 卦象描述: ${result.benGua.description}
    
    2. 动爻位置: 第 ${result.movingLineIndex} 爻 (自下而上).
    
    3. 互卦 (内在因素/事物演变过程):
       - ${result.huGua.fullName} (${result.huGua.upper.chineseName}${result.huGua.lower.chineseName})
       - 上卦: ${result.huGua.upper.chineseName} (${result.huGua.upper.nature})，五行属【${getTrigramElement(result.huGua.upper.name)}】
       - 下卦: ${result.huGua.lower.chineseName} (${result.huGua.lower.nature})，五行属【${getTrigramElement(result.huGua.lower.name)}】
       - 卦象描述: ${result.huGua.description}
       
    4. 变卦 (终极未来/事物结果):
       - ${result.bianGua.fullName} (${result.bianGua.upper.chineseName}${result.bianGua.lower.chineseName})
       - 上卦: ${result.bianGua.upper.chineseName} (${result.bianGua.upper.nature})，五行属【${getTrigramElement(result.bianGua.upper.name)}】
       - 下卦: ${result.bianGua.lower.chineseName} (${result.bianGua.lower.nature})，五行属【${getTrigramElement(result.bianGua.lower.name)}】
       - 卦象描述: ${result.bianGua.description}

    请结合周易大衍天书的“体用学说”，根据动爻划分体卦（无动爻之卦，代表求问者自身主体）与用卦（有动爻之卦，代表所问的事、外部环境）。
    推演本卦和变卦中“体”、“用”的五行属相及“体用生克、五行走向”关系，并据此得出天机结论：
    - 体用比和：同心同德，顺风顺水。
    - 用生体：贵人提携，顺遂大吉。
    - 体克用：虽有些许劳神，但能成功掌控局势，利。
    - 体生用：付出甚巨，力量耗散，宜收敛休养，平。
    - 用克体：压力重重，强敌环伺或多遇掣肘。

    请返回 JSON 格式的响应，包含以下字段:
    - summary: 一句简练的终极判词（如“云开雾散，否极泰来”，15字以内），概括吉凶天机。
    - poem: 一首四句诗，描述其命运演变与前路意境（五言或七言绝句）。
    - guaCi: 对本卦《周易》卦辞的画龙点睛之评。
    - interpretation: 详细深入的解卦分析。重点分析本、互、变三卦的上下卦具体象义，代表何种五行，以及“五行走向与体用生克”的动态趋势，展现事态由初创到变化到终局的过程。
    - advice: 给求测者在工作、情感或修行中的具体启示与哲理建议，帮其顺应太极乾坤之势，趋吉避避灾。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            poem: { type: Type.STRING },
            guaCi: { type: Type.STRING },
            interpretation: { type: Type.STRING },
            advice: { type: Type.STRING }
          },
          required: ["summary", "poem", "guaCi", "interpretation", "advice"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Oracle");

    return JSON.parse(text) as AIInterpretation;
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      summary: "混沌初开，终局自在。",
      poem: "明镜生微尘，\n幽谷待回音。\n待得雷雨过，\n一念见本心。",
      guaCi: "时止则止，时行则行，动静不失其时。",
      interpretation: "天机蒙上了一层薄雾（未检测到有效API密钥或网络连接受阻）。但您的命运本卦代表求问者当前的本心，互卦正进行内在蜕变，变卦指向未来。请查阅下方命运之书中固有的详细解析，卦象已经展现，求测心诚，虽无外在判语，万物五行生克已注定其生生不息之理，自可趋吉避凶。",
      advice: "外在的占断只是指引，内心的坚定才是扭转乾坤、改写命运之书的真正神笔。修身养性，顺应五行流转，静耐天时即可。"
    };
  }
};