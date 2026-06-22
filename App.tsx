import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import HexagramDisplay from './components/HexagramDisplay';
import { GameStage, DivinationResult, AIInterpretation } from './types';
import { 
  calculateDivination, 
  getTrigramElementSymbol, 
  getTrigramMeaning, 
  getCurrentDoubleHourInfo, 
  getElementsFlow, 
  DoubleHourInfo, 
  FlowAnalysisResult,
  getTrigramDetails,
  getInternalShengKe
} from './services/ichingLogic';
import { getDivinationInterpretation } from './services/geminiService';

// Five Elements colors & style maps
const elementColorMap: Record<string, { bg: string; text: string; border: string; glow: string }> = {
  '金': { bg: 'bg-[#f4f4f0] hover:bg-[#e4e4df]', text: 'text-amber-800', border: 'border-amber-400', glow: 'shadow-amber-500/20' },
  '木': { bg: 'bg-[#eef5ed] hover:bg-[#dee8dd]', text: 'text-emerald-800', border: 'border-emerald-400', glow: 'shadow-emerald-500/20' },
  '水': { bg: 'bg-[#edf3f6] hover:bg-[#deecf0]', text: 'text-indigo-800', border: 'border-indigo-400', glow: 'shadow-indigo-500/20' },
  '火': { bg: 'bg-[#f6eeee] hover:bg-[#eddada]', text: 'text-rose-800', border: 'border-rose-400', glow: 'shadow-rose-500/20' },
  '土': { bg: 'bg-[#f6f2eb] hover:bg-[#ede5da]', text: 'text-yellow-905', border: 'border-yellow-600', glow: 'shadow-yellow-500/20' },
};

/**
 * Interactive SVG-based energy flow director for body-use interactions
 */
const FlowDiagram: React.FC<{ flow: FlowAnalysisResult }> = ({ flow }) => {
  const isGenerating = flow.bodyUseType === '用生体' || flow.bodyUseType === '体生用';
  const isOvercoming = flow.bodyUseType === '体克用' || flow.bodyUseType === '用克体';
  const isBiHe = flow.bodyUseType === '比和';

  // Determine direction
  // Left to Right: Body -> Use
  // Right to Left: Use -> Body
  let direction: 'left-to-right' | 'right-to-left' | 'both' = 'both';
  if (flow.bodyUseType === '体生用' || flow.bodyUseType === '体克用') {
    direction = 'left-to-right';
  } else if (flow.bodyUseType === '用生体' || flow.bodyUseType === '用克体') {
    direction = 'right-to-left';
  }

  const tiStyle = elementColorMap[flow.tiGuaElement] || elementColorMap['金'];
  const yongStyle = elementColorMap[flow.yongGuaElement] || elementColorMap['金'];

  return (
    <div className="w-full flex flex-col items-center py-4 bg-orange-50/20 border border-stone-250 rounded-xl p-4 my-2 relative">
      <div className="text-xs font-serif text-stone-500 mb-2 font-bold tracking-widest text-center">
        📖 当前卦位体用五行能量流转图
      </div>

      <div className="w-full flex items-center justify-between md:px-6 relative">
        
        {/* Left Side: Body Trigram Circle (Seal Style) */}
        <div className={`w-24 h-24 rounded-full border-2 ${tiStyle.border} ${tiStyle.bg} flex flex-col items-center justify-center shadow-md relative group transition-all duration-300`}>
          <div className="absolute inset-0.5 rounded-full border border-dashed border-stone-300"></div>
          <span className="text-[10px] text-stone-500 font-serif leading-none mb-1 font-bold">体卦 (自我的能量)</span>
          <span className="text-3xl font-calligraphy text-stone-800 leading-none">{flow.tiGuaSymbol}</span>
          <span className={`text-[11px] font-bold mt-1 px-1.5 py-0.5 rounded bg-white/80 border border-dashed text-stone-700`}>
            {flow.tiGuaElement} · {flow.tiGuaNature}
          </span>
        </div>

        {/* Middle Line & Arrow Canvas */}
        <div className="flex-1 h-24 relative flex items-center justify-center px-2">
          
          {/* Main SVG connecting vector */}
          <svg className="w-full h-full overflow-visible" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arrow-right" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#a8201a" />
              </marker>
              <marker id="arrow-left" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#a8201a" />
              </marker>
            </defs>

            {/* Path rendering */}
            {direction === 'left-to-right' && (
              <>
                <path 
                  id="flowPath"
                  d="M 10 48 Q 60 20, 110 48" 
                  fill="none" 
                  stroke={isGenerating ? '#22c55e' : '#e11d48'} 
                  strokeWidth="3" 
                  markerEnd="url(#arrow-right)"
                  className="stroke-dasharray-5"
                />
                
                {/* Flow animation bullet */}
                <circle r="4" fill="#a8201a">
                  <animateMotion dur="1.8s" repeatCount="indefinite" path="M 10 48 Q 60 20, 110 48" />
                </circle>
              </>
            )}

            {direction === 'right-to-left' && (
              <>
                <path 
                  id="flowPath"
                  d="M 110 48 Q 60 20, 10 48" 
                  fill="none" 
                  stroke={isGenerating ? '#22c55e' : '#e11d48'} 
                  strokeWidth="3" 
                  markerEnd="url(#arrow-left)"
                />
                
                {/* Flow animation bullet */}
                <circle r="4" fill="#22c55e">
                  <animateMotion dur="1.8s" repeatCount="indefinite" path="M 110 48 Q 60 20, 10 48" />
                </circle>
              </>
            )}

            {direction === 'both' && (
              <>
                <path 
                  d="M 10 48 L 110 48" 
                  fill="none" 
                  stroke="#c27803" 
                  strokeWidth="3" 
                  strokeDasharray="4 4"
                />
                {/* Left flowing bullet */}
                <circle r="3.5" fill="#c27803">
                  <animateMotion dur="2.2s" repeatCount="indefinite" path="M 110 48 L 10 48" />
                </circle>
                {/* Right flowing bullet */}
                <circle r="3.5" fill="#c27803">
                  <animateMotion dur="2.2s" repeatCount="indefinite" path="M 10 48 L 110 48" />
                </circle>
              </>
            )}
          </svg>

          {/* Action text overlay in the center of middle area */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#faf6eb]/90 px-2 py-1 rounded border border-stone-200 shadow-sm z-10 flex flex-col items-center">
            <span className="text-[12px] font-bold text-stone-700 tracking-wider">
              {isBiHe ? '同气相生 (比和)' : ''}
              {flow.bodyUseType === '用生体' ? '用生体 (得生)' : ''}
              {flow.bodyUseType === '体生用' ? '体生用 (泄元)' : ''}
              {flow.bodyUseType === '体克用' ? '体克用 (制伏)' : ''}
              {flow.bodyUseType === '用克体' ? '用克体 (受克)' : ''}
            </span>
            <span className="text-[9px] text-stone-400 font-serif leading-none mt-1">
              {isGenerating ? '🌟 滋养相生' : ''}
              {isOvercoming ? '⚔️ 阻遏相克' : ''}
              {isBiHe ? '🤝 平行和顺' : ''}
            </span>
          </div>
        </div>

        {/* Right Side: Use Trigram Circle (Seal Style) */}
        <div className={`w-24 h-24 rounded-full border-2 ${yongStyle.border} ${yongStyle.bg} flex flex-col items-center justify-center shadow-md relative group transition-all duration-300`}>
          <div className="absolute inset-0.5 rounded-full border border-dashed border-stone-300"></div>
          <span className="text-[10px] text-stone-500 font-serif leading-none mb-1 font-bold">用卦 (所起之物)</span>
          <span className="text-3xl font-calligraphy text-stone-800 leading-none">{flow.yongGuaSymbol}</span>
          <span className={`text-[11px] font-bold mt-1 px-1.5 py-0.5 rounded bg-white/80 border border-dashed text-stone-700`}>
            {flow.yongGuaElement} · {flow.yongGuaNature}
          </span>
        </div>

      </div>

      {/* Narrative bottom note */}
      <div className="mt-3 text-center text-[10px] text-stone-500 font-serif max-w-sm px-4">
        {flow.bodyUseType === '用生体' && "👉 外部气运正源源不断向您输送吉能。顺遂万事，事半功倍！"}
        {flow.bodyUseType === '体克用' && "👉 您心性坚定，气魄宏伟，虽花费精力，但乾坤尽在掌握！"}
        {flow.bodyUseType === '体生用' && "👉 自身能量正单向耗散以成全它物。宜静心收敛，不可盲动。"}
        {flow.bodyUseType === '用克体' && "👉 身前时局压抑紧绷，有突兀窒碍。戒骄戒躁，退守安身。"}
        {flow.bodyUseType === '比和' && "👉 外里和谐融洽，多得挚友护持之功，大势稳健无虞。"}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [stage, setStage] = useState<GameStage>(GameStage.Intro);
  const [num1, setNum1] = useState<string>('');
  const [num2, setNum2] = useState<string>('');
  const [questionText, setQuestionText] = useState<string>('');
  const [questionCategory, setQuestionCategory] = useState<string>('general');
  const [addHour, setAddHour] = useState<boolean>(true);
  const [currentHourInfo, setCurrentHourInfo] = useState<DoubleHourInfo | null>(null);
  const [result, setResult] = useState<DivinationResult | null>(null);
  const [aiData, setAiData] = useState<AIInterpretation | null>(null);
  
  // Results page pagination (0, 1, 2, 3 representing physical pages pairs 1, 2, 3, 4)
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [selectedAnalysisHex, setSelectedAnalysisHex] = useState<'ben' | 'hu' | 'bian'>('ben');
  const [loadingText, setLoadingText] = useState<string>("");
  const [tipIndex, setTipIndex] = useState<number>(0);

  const loadingTips = [
    "正在沟通太极阴阳两仪...",
    "正在排演六十四卦吉凶...",
    "正在测算本卦、互卦与变卦...",
    "正在推演五行走向与体用关系...",
    "命运之书正在缓缓展开其天机..."
  ];

  // Rotate loading tips during computation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (stage === GameStage.Calculating) {
      interval = setInterval(() => {
        setTipIndex((prev) => (prev + 1) % loadingTips.length);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [stage]);

  // Read current system double hour
  useEffect(() => {
    setCurrentHourInfo(getCurrentDoubleHourInfo());
    const hourInterval = setInterval(() => {
      setCurrentHourInfo(getCurrentDoubleHourInfo());
    }, 30000);
    return () => clearInterval(hourInterval);
  }, []);

  const handleRandomize = () => {
    const r1 = Math.floor(Math.random() * 999) + 1;
    const r2 = Math.floor(Math.random() * 999) + 1;
    setNum1(r1.toString());
    setNum2(r2.toString());
  };

  const handleReset = () => {
    setStage(GameStage.Intro);
    setNum1('');
    setNum2('');
    setQuestionText('');
    setQuestionCategory('general');
    setResult(null);
    setAiData(null);
    setActivePageIndex(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Parse values or fallback to random
    let n1 = parseInt(num1.trim(), 10);
    let n2 = parseInt(num2.trim(), 10);

    if (isNaN(n1) || n1 <= 0) {
      n1 = Math.floor(Math.random() * 999) + 1;
    }
    if (isNaN(n2) || n2 <= 0) {
      n2 = Math.floor(Math.random() * 999) + 1;
    }

    setNum1(n1.toString());
    setNum2(n2.toString());

    setStage(GameStage.Calculating);
    setLoadingText(loadingTips[0]);
    setTipIndex(0);

    // Dynamic hour calculation
    const hourInfo = getCurrentDoubleHourInfo();
    const hourVal = addHour ? hourInfo.index : 0;
    const movingLineRaw = n1 + n2 + hourVal;

    const calcResult = calculateDivination(n1, n2, movingLineRaw);
    setResult(calcResult);

    try {
      const interpretation = await getDivinationInterpretation(calcResult, questionText, questionCategory);
      setAiData(interpretation);
      setStage(GameStage.Result);
    } catch (err) {
      console.error("Gemini system failed, sliding to static dictionary", err);
      setStage(GameStage.Result);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-stone-950 text-stone-200 selection:bg-amber-800/30 font-sans flex flex-col justify-between">
      
      {/* Immersive Mystical Ambient Room Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-stone-900 via-stone-950 to-black pointer-events-none z-0"></div>
      
      {/* Soft warm light glowing behind the book */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-[100px] pointer-events-none z-0"></div>
      
      {/* Header */}
      <header className="relative z-20 flex justify-between items-center p-4 md:px-8 border-b border-white/5 backdrop-blur-sm">
        <h1 className="text-xl md:text-2xl font-calligraphy text-amber-100 tracking-[0.4em] flex items-center gap-2">
          <span className="text-amber-500 text-3xl">📖</span> 命运之书
        </h1>
        {stage === GameStage.Result && (
          <button 
            onClick={handleReset} 
            className="text-xs border border-amber-800/40 px-4 py-1.5 rounded-md bg-stone-900 text-amber-300 hover:bg-stone-800 hover:border-amber-500 transition-all font-serif tracking-[0.2em] cursor-pointer"
          >
            合上神书 · 重新问命
          </button>
        )}
      </header>

      {/* MAIN CONTAINER: Rigid Screen Size constraint to stop vertical scrolling */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-2 md:p-6 overflow-hidden">
        
        <AnimatePresence mode="wait">
          
          {/* STAGE: INTRO (Style as Open Book) */}
          {stage === GameStage.Intro && (
            <motion.div 
              key="intro-book"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.6 }}
              className="w-full max-w-5xl h-[80vh] min-h-[500px] max-h-[700px] flex flex-col relative"
            >
              
              {/* Outer physical book binder background */}
              <div className="absolute inset-0 bg-stone-900 border-8 border-[#3b1206] shadow-2xl shadow-black/80 rounded-2xl p-1 z-0"></div>
              
              {/* Inner paper sheets stacked edge shadow */}
              <div className="absolute inset-[3px] border border-amber-800/10 rounded-[12px] z-10 pointer-events-none"></div>

              {/* The Opened Book Layout */}
              <div className="relative z-10 w-full h-full flex flex-col md:flex-row bg-[#FAF6EC] rounded-xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-stone-300 shadow-xl">
                
                {/* Book spine middle leather gutter for Desktop style */}
                <div className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[40px] bg-gradient-to-r from-stone-400/20 via-stone-950/45 to-stone-400/20 z-10 pointer-events-none border-x border-stone-800/10"></div>
                
                {/* LEFT PAGE: LORE / PREFACE */}
                <div className="flex-1 p-6 md:p-10 flex flex-col justify-between text-stone-800 font-serif h-1/2 md:h-full overflow-y-auto">
                  <div className="space-y-4">
                    <div className="text-center md:text-left">
                      <span className="text-[10px] tracking-[0.4em] text-red-800 font-bold uppercase block mb-1">PROLOGUE</span>
                      <h2 className="text-3xl font-calligraphy text-[#2c2419] tracking-widest">
                        命运之书 · 启
                      </h2>
                      <div className="w-12 h-[2px] bg-red-800 my-2"></div>
                    </div>

                    <div className="space-y-4 text-stone-700 text-sm leading-relaxed text-justify relative">
                      <p>
                        “世事无常，皆有玄轨理数在运行。或因数字、或因时辰，宿命的丝线交织于乾坤两仪之中。”
                      </p>
                      <p>
                        本《命运之书》承袭华夏上古经天之理。您只需随意输入两个生命吉数（代表灵感与空间交集），并可选择融入当下天时时辰（作为流变之机），即可叩开命运之门。
                      </p>
                      <p>
                        神书将凭两仪神数当即衍算出您的 **本卦**、**互卦**、与**变卦**。通过体用五行能量的循环流转通道，揭示其相生相克的微芒天机，为您明示前路方向。
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-stone-300 pt-4 flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2">
                      <span className="text-red-800 text-lg">☯</span>
                      <span className="text-xs text-stone-500 tracking-wider">天道自衡 · 心诚则灵</span>
                    </div>
                    <span className="text-xs text-stone-400">第一卷 · 序章</span>
                  </div>
                </div>

                {/* RIGHT PAGE: INPUT FORM RITUAL */}
                <div className="flex-1 p-6 md:p-10 flex flex-col justify-between text-stone-800 h-1/2 md:h-full overflow-y-auto bg-[#faf6eb]/95 relative group">
                  
                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] tracking-[0.4em] text-stone-500 font-bold uppercase block mb-1">RITUAL</span>
                      <h3 className="text-2xl font-serif text-[#2c2419] font-medium tracking-wide">
                        九野之测 · 起卦
                      </h3>
                      <div className="w-12 h-[1px] bg-stone-400 my-2"></div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4 text-stone-700">
                      
                      {/* 所问之人与所问之事 */}
                      <div className="space-y-3 bg-[#fcf9f2] p-3 rounded-lg border border-stone-250">
                        <div className="space-y-1">
                          <label className="text-xs font-serif font-bold text-stone-700 block flex items-center gap-1">
                            <span>🏮 所问之事 (求问心念)</span>
                          </label>
                          <input 
                            type="text" 
                            required
                            placeholder="如：问近期调薪机会、下半年健康、两人姻缘走向..."
                            value={questionText}
                            onChange={(e) => setQuestionText(e.target.value)}
                            className="w-full bg-white border border-stone-300 rounded px-2.5 py-1.5 text-stone-800 placeholder:text-stone-400 font-serif text-xs focus:border-red-800 focus:outline-none focus:ring-1 focus:ring-red-800 transition-all"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-serif font-bold text-stone-700 block">
                            🧭 意念类征 (选择分析类象)
                          </label>
                          <select
                            value={questionCategory}
                            onChange={(e) => setQuestionCategory(e.target.value)}
                            className="w-full bg-white border border-stone-300 rounded px-2 py-1.5 text-stone-800 font-serif text-xs focus:border-red-800 focus:outline-none transition-all cursor-pointer"
                          >
                            <option value="general">综合运势 · 乾坤大运</option>
                            <option value="career">事业求财 · 财官机缘</option>
                            <option value="marriage">婚姻情感 · 姻缘红鸾</option>
                            <option value="health">身体健康 · 气机脏腑</option>
                            <option value="travel">出行游历 · 走方地理</option>
                          </select>
                        </div>
                      </div>

                      {/* Numbers Inputs */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-serif text-stone-600 block">其一 · 乾坤灵数 (上卦)</label>
                          <input 
                            type="number" 
                            min="1"
                            max="99999"
                            required
                            placeholder="如: 815"
                            value={num1}
                            onChange={(e) => setNum1(e.target.value)}
                            className="w-full bg-[#fcfaf7] border border-stone-300 rounded px-3 py-2 text-stone-800 placeholder:text-stone-400 font-mono text-center text-sm focus:border-red-800 focus:outline-none focus:ring-1 focus:ring-red-800 transition-all"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-serif text-stone-600 block">其二 · 地灵吉数 (下卦)</label>
                          <input 
                            type="number" 
                            min="1"
                            max="99999"
                            required
                            placeholder="如: 2026"
                            value={num2}
                            onChange={(e) => setNum2(e.target.value)}
                            className="w-full bg-[#fcfaf7] border border-stone-300 rounded px-3 py-2 text-stone-800 placeholder:text-stone-400 font-mono text-center text-sm focus:border-red-800 focus:outline-none focus:ring-1 focus:ring-red-800 transition-all"
                          />
                        </div>
                      </div>

                      {/* Random Button */}
                      <div className="text-right">
                        <button 
                          type="button" 
                          onClick={handleRandomize}
                          className="text-[11px] text-red-800 hover:text-red-700 font-serif underline transition-all cursor-pointer"
                        >
                          ✦ 乾坤代抽 · 契合吉数
                        </button>
                      </div>

                      {/* Hour Toggle Switch */}
                      <div className="border-t border-stone-250 pt-2 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5 max-w-[80%]">
                            <span className="text-xs font-bold text-stone-700 block">融入天时（卦添时辰）</span>
                            <span className="text-[10px] text-stone-500 block leading-tight">使起卦瞬间的十二时辰作为卦象演变的“变爻”依据。</span>
                          </div>
                          
                          {/* Toggle */}
                          <div className="relative flex items-center select-none">
                            <input 
                              type="checkbox" 
                              id="hourToggle"
                              checked={addHour}
                              onChange={() => setAddHour(!addHour)}
                              className="sr-only"
                            />
                            <label 
                              htmlFor="hourToggle"
                              className={`w-10 h-5.5 rounded-full transition-all duration-300 cursor-pointer relative ${
                                addHour ? 'bg-red-800' : 'bg-stone-300 border border-stone-400'
                              }`}
                            >
                              <span 
                                className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white transition-all duration-300 shadow-sm ${
                                  addHour ? 'transform translate-x-4 bg-amber-50' : 'bg-slate-400'
                                }`}
                              />
                            </label>
                          </div>
                        </div>

                        {addHour && currentHourInfo && (
                          <div className="bg-[#f5efde] border border-[#eadaab]/60 p-2 rounded text-[10px] text-amber-900 font-serif flex justify-between items-center animate-fadeIn">
                            <span>📅 天地时辰：<b className="text-red-850">{currentHourInfo.name}</b> ({currentHourInfo.timeRange})</span>
                            <span className="bg-[#eadaab] text-stone-800 px-1.5 py-0.2 rounded">属性 · {currentHourInfo.zodiac} (值:{currentHourInfo.index})</span>
                          </div>
                        )}
                      </div>

                      {/* Submit Trigger */}
                      <button 
                        type="submit"
                        className="w-full py-3 bg-red-900 hover:bg-red-800 text-amber-50 rounded border border-red-950 font-serif font-bold text-center text-sm tracking-[0.4em] shadow hover:shadow-md transition-all cursor-pointer"
                      >
                        启 封 命 运 之 书
                      </button>

                    </form>
                  </div>

                  <div className="border-t border-stone-300 pt-3 flex justify-between text-xs text-stone-400 mt-4">
                    <span>* 默契自连，求无妄言</span>
                    <span>起卦 · 第二页</span>
                  </div>

                </div>

              </div>

            </motion.div>
          )}

          {/* STAGE: CALCULATING (Pages Turning effect) */}
          {stage === GameStage.Calculating && (
            <motion.div 
              key="calculating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center space-y-6"
            >
              <div className="relative w-40 h-40 flex items-center justify-center bg-[#faf6eb]/50 rounded-full border border-amber-600/20 shadow-[0_0_80px_rgba(230,160,80,0.15)] overflow-hidden">
                
                {/* Ancient solar compass ring lines background */}
                <div className="absolute inset-0 border-4 border-dashed border-red-800/10 rounded-full animate-spin" style={{ animationDuration: '30s' }}></div>
                <div className="absolute inset-4 border border-dashed border-stone-500/10 rounded-full animate-spin duration-3000 direction-reverse"></div>
                
                {/* Central flipping manuscript/page silhouette animation */}
                <span className="text-6xl animate-pulse select-none">📖</span>
              </div>

              <div className="text-center space-y-1">
                <p className="text-xl font-calligraphy text-amber-100/90 tracking-[0.3em] font-medium min-h-[1.5rem]">
                  {loadingTips[tipIndex]}
                </p>
                <p className="text-xs text-stone-500 font-serif animate-pulse">
                  神书翻转，天地五行重新排排演中...
                </p>
              </div>
            </motion.div>
          )}

          {/* STAGE: RESULT (Tactile double-page book layout with rigid no window scrolling limits) */}
          {stage === GameStage.Result && result && (
            <motion.div 
              key="result-book"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="w-full max-w-5xl h-[80vh] min-h-[500px] max-h-[700px] flex flex-col relative z-10 pb-16"
            >
              
              {/* Wooden Table/Plinth Desk border binder shadow wrapper */}
              <div className="absolute inset-0 bg-stone-900 border-8 border-[#340f04] shadow-2xl shadow-black/90 rounded-2xl p-1 z-0"></div>

              {/* The Tactile Book Body with parchment background */}
              <div className="relative z-10 w-full flex-1 flex flex-col md:flex-row bg-[#FAF6EC] rounded-xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-stone-300">
                
                {/* Book spine middle gutter shadow */}
                <div className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[40px] bg-gradient-to-r from-stone-400/25 via-stone-950/45 to-stone-400/25 z-20 pointer-events-none border-x border-stone-800/10"></div>
                
                <AnimatePresence mode="wait">
                  
                  {/* ROUND 1: PAGES 1-2: THE TRIGRAMS / THE CORES */}
                  {activePageIndex === 0 && (
                    <motion.div 
                      key="page-group-1"
                      initial={{ opacity: 0, x: 25 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -25 }}
                      transition={{ duration: 0.4 }}
                      className="w-full h-full flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-stone-300"
                    >
                      {/* PAGE 1: BEN GUA (现状) */}
                      <div className="flex-1 p-5 md:p-8 flex flex-col justify-between text-stone-850 h-1/2 md:h-full overflow-y-auto scrollbar-thin scrollbar-thumb-stone-300">
                        <div className="space-y-4">
                          <div className="flex justify-between items-center border-b border-stone-300 pb-1.5">
                            <span className="text-[10px] tracking-widest text-[#a8201a] font-serif font-bold">● 第一章 · 现状</span>
                            <span className="text-[10px] text-stone-400 font-serif">第 壹 页</span>
                          </div>

                          <div className="flex flex-col items-center">
                            <HexagramDisplay 
                              hexagram={result.benGua} 
                              label="主卦 · 现状之由" 
                              highlightIndex={result.movingLineIndex} 
                            />
                            {/* Moving Line Annotation */}
                            <div className="mt-3.5 px-3 py-1 bg-red-950/5 border border-red-800/10 text-[11px] text-red-900 rounded font-serif text-center animate-pulse tracking-wider">
                              动爻在第 <b className="font-bold">{result.movingLineIndex}</b> 爻 (由下而上发生突跃)
                            </div>
                          </div>

                          {/* Original Text Description */}
                          <div className="bg-[#fcf7e8] border border-[#ecdba8]/50 p-3 rounded text-stone-800 font-serif">
                            <span className="text-xs font-bold text-stone-500 block mb-1">【易经本初卦辞】</span>
                            <p className="text-sm md:text-base leading-relaxed tracking-wide font-medium text-stone-900 border-l-2 border-amber-800/60 pl-2.5">
                              {result.benGua.guaCi}
                            </p>
                          </div>

                          <div className="text-xs text-stone-600 leading-relaxed font-serif space-y-1 bg-stone-100 p-2.5 rounded border border-stone-200">
                            <span className="font-bold text-stone-700">现状释解：</span>
                            <span>{result.benGua.description}</span>
                          </div>

                        </div>

                        <div className="border-t border-stone-300 pt-3 flex justify-between text-[11px] text-stone-400 mt-2 font-serif">
                          <span>* 当前代表求受自身主体</span>
                          <span>主卦能量印证</span>
                        </div>
                      </div>

                      {/* PAGE 2: HU GUA & BIAN GUA (变卦，终局) */}
                      <div className="flex-1 p-5 md:p-8 flex flex-col justify-between text-[#2c2419] h-1/2 md:h-full overflow-y-auto scrollbar-thin scrollbar-thumb-stone-300">
                        <div className="space-y-4">
                          <div className="flex justify-between items-center border-b border-stone-300 pb-1.5">
                            <span className="text-[10px] tracking-widest text-[#a8201a] font-serif font-bold">● 衍变与归宿</span>
                            <span className="text-[10px] text-stone-400 font-serif">第 贰 页</span>
                          </div>

                          {/* Two secondary Hexagram rows side by side or compact stacked */}
                          <div className="grid grid-cols-2 gap-4">
                            
                            {/* Hu Gua (Mutual) */}
                            <div className="bg-[#f5f2eb]/60 border border-stone-300 p-3 rounded-lg flex flex-col items-center">
                              <span className="text-[10px] text-stone-500 font-serif uppercase tracking-widest mb-1.5 font-bold">互卦 · 变迁机理</span>
                              <div className="scale-75 origin-top mb-1">
                                <HexagramDisplay hexagram={result.huGua} label="" />
                              </div>
                              <span className="text-lg font-calligraphy text-stone-800 mt-1">{result.huGua.fullName}</span>
                              <p className="text-[9px] text-stone-500 font-serif text-center mt-1 leading-relaxed line-clamp-3">
                                {result.huGua.description}
                              </p>
                            </div>

                            {/* Bian Gua (Outcome) */}
                            <div className="bg-[#f5f2eb]/60 border border-[#c27803]/20 p-3 rounded-lg flex flex-col items-center shadow-sm">
                              <span className="text-[10px] text-amber-800 font-serif uppercase tracking-widest mb-1.5 font-bold">变卦 · 命运终局</span>
                              <div className="scale-75 origin-top mb-1">
                                <HexagramDisplay hexagram={result.bianGua} label="" />
                              </div>
                              <span className="text-lg font-calligraphy text-amber-900 mt-1">{result.bianGua.fullName}</span>
                              <p className="text-[9px] text-stone-500 font-serif text-center mt-1 leading-relaxed line-clamp-3">
                                {result.bianGua.description}
                              </p>
                            </div>

                          </div>

                          {/* Secondary text */}
                          <div className="bg-stone-50 border border-stone-200 p-3 rounded font-serif text-xs text-stone-605 space-y-1.5">
                            <p>
                              <b className="text-stone-800">互卦：</b>代表事务的发展过程，代表当前事物走向终局的核心中间演变契机。
                            </p>
                            <p>
                              <b className="text-amber-900">变卦：</b>由动爻阴阳突变而生，预示着该求问事态最终必然抵达的命运方向与归宿。
                            </p>
                          </div>

                        </div>

                        <div className="border-t border-stone-300 pt-3 flex justify-between text-[11px] text-stone-400 mt-2 font-serif">
                          <span>* 终局之理，尽于变爻中</span>
                          <span>过程与终点</span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* ROUND 2: PAGES 3-4: FIVE ELEMENTS INTERACTION MATRIX & TEXT */}
                  {activePageIndex === 1 && (
                    <motion.div 
                      key="page-group-2"
                      initial={{ opacity: 0, x: 25 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -25 }}
                      transition={{ duration: 0.4 }}
                      className="w-full h-full flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-stone-300"
                    >
                      {/* PAGE 3: FIVE ELEMENTS DIGRAM WORKINGS */}
                      <div className="flex-1 p-5 md:p-8 flex flex-col justify-between text-stone-850 h-1/2 md:h-full overflow-y-auto scrollbar-thin scrollbar-thumb-stone-300">
                        <div className="space-y-4">
                          
                          <div className="flex justify-between items-center border-b border-stone-300 pb-1.5">
                            <span className="text-[10px] tracking-widest text-[#a8201a] font-serif font-bold">● 第二章 · 能量定向</span>
                            <span className="text-[10px] text-stone-400 font-serif">第 叁 页</span>
                          </div>

                          <div>
                            <span className="text-[11px] text-stone-400 tracking-wider block font-serif uppercase">The Vector of Energy Flow</span>
                            <h3 className="text-2xl font-serif text-[#2c2419] font-medium">体用五行能量流</h3>
                            <div className="w-8 h-[2px] bg-red-800 my-1"></div>
                          </div>

                          {/* Dynamic SVG / Flow Drawing Component with Clear Directional Arrows */}
                          {(() => {
                            const flow = getElementsFlow(result.benGua.upper, result.benGua.lower, result.movingLineIndex);
                            return <FlowDiagram flow={flow} />;
                          })()}

                          {/* Helpful short definitions */}
                          <div className="bg-[#fdfbf7] p-2.5 rounded border border-stone-200 text-[10px] font-serif text-stone-600 leading-relaxed">
                            <div className="font-bold text-stone-750 mb-0.5">五行简明相克诀：</div>
                            <span>
                              🟢 绿(木) ➔ 🔴 红(火) ➔ 🟡 黄(土) ➔ ⚪ 白(金) ➔ 🔵 蓝(水) ➔ 🟢 (相生)
                              <br />
                              ⚔️ 金克木、木克土、土克水、水克火、火克金 (相克)
                            </span>
                          </div>

                        </div>

                        <div className="border-t border-stone-300 pt-3 flex justify-between text-[11px] text-stone-400 mt-2 font-serif">
                          <span>* 动为用，静为主体</span>
                          <span>五行定位法诀</span>
                        </div>
                      </div>

                      {/* PAGE 4: DETAILED EXPLANATION */}
                      <div className="flex-1 p-5 md:p-8 flex flex-col justify-between text-[#2c2419] h-1/2 md:h-full overflow-y-auto scrollbar-thin scrollbar-thumb-stone-300">
                        <div className="space-y-4">
                          
                          <div className="flex justify-between items-center border-b border-stone-300 pb-1.5">
                            <span className="text-[10px] tracking-widest text-amber-800 font-serif font-bold">● 流转吉凶注解</span>
                            <span className="text-[10px] text-stone-400 font-serif">第 肆 页</span>
                          </div>

                          {/* Detailed commentary of the derived dynamic */}
                          {(() => {
                            const bFlow = getElementsFlow(result.benGua.upper, result.benGua.lower, result.movingLineIndex);
                            const biFlow = getElementsFlow(result.bianGua.upper, result.bianGua.lower, result.movingLineIndex);
                            
                            let conclusionTitle = "";
                            let conclusionText = "";

                            if (bFlow.bodyUseType === '用克体' && (biFlow.bodyUseType === '用生体' || biFlow.bodyUseType === '体克用')) {
                              conclusionTitle = "否极泰来 · 困龙升天";
                              conclusionText = "神书开解：主卦呈【用克体】之势，说明您当下受着外部事物和环境沉重的克制压力，常起憋屈窒碍；但命盘翻转到变卦终局时，演变出了相助吉和。预示近期困境将自然碎裂消融，迎头迎来贵人与大好时机。请坚毅稳住当下，大器将成！";
                            } else if ((bFlow.bodyUseType === '用生体' || bFlow.bodyUseType === '比和') && biFlow.bodyUseType === '用克体') {
                              conclusionTitle = "居安思危 · 防微杜渐";
                              conclusionText = "神书警示：目前主卦呈现生扶，外部顺意祥和、多受关照；可叹的是，变卦终盘最终走向【用克体】，意味着后期各方牵引力与克制纷至沓来，局势大变。命运告诫您，不可贪恋眼下安逸，及早退身避险或积筹防范。";
                            } else if (biFlow.bodyUseType === '用生体') {
                              conclusionTitle = "天恩眷顾 · 顺势大吉";
                              conclusionText = "神书开解：您的终局极点落在【用卦生体】，此乃五行走向中最为尊贵的星宿格局。象征事态越到后期，外部资源越发来成全、滋养您的元宿。贵人引路，机缘如雨。无需过度焦虑纠结，顺流而下即可大功告成。";
                            } else if (biFlow.bodyUseType === '用克体') {
                              conclusionTitle = "韬光养晦 · 避其锋芒";
                              conclusionText = "神书指示：命运终盘落在【用卦克体】，水火山急，阻碍反扑而下。外界强行压制，不宜盲目出击和硬拼。最适合您的解数是抱守本心、默默修身积蓄，退而结网。等天地风和日丽，宿命枷锁自然卸下，再展宏图。";
                            } else {
                              conclusionTitle = "体用相合 · 水到渠成";
                              conclusionText = "神书开解：体用五行运行于和谐和顺的均势空间内（比和、或体克用生）。这代表您自身拥有调和当下和未来的控制权。虽然过程需要一些脚踏实地的工作心神支出，但由于并无突兀烈火相抗，只要凭借中庸、沉稳的品行自律，事态必将圆满顺畅。";
                            }

                            return (
                              <div className="space-y-4 font-serif">
                                <div className="bg-[#fbf4e5] p-3.5 rounded-lg border-l-3 border-[#c27803] my-2">
                                  <h4 className="text-base text-amber-900 font-bold tracking-widest block mb-1">
                                    ⚔️ 终极宿命走向：{conclusionTitle}
                                  </h4>
                                  <p className="text-xs text-stone-700 leading-relaxed text-justify">
                                    {conclusionText}
                                  </p>
                                </div>

                                <div className="space-y-3 pt-2">
                                  <h5 className="text-[11px] font-bold text-stone-500 uppercase tracking-widest">体用运行明细</h5>
                                  <div className="bg-[#f9f8f4] border border-stone-200 rounded p-3 text-xs text-stone-700 space-y-2 leading-relaxed">
                                    <p>
                                      <b>主位能量走向:</b> {bFlow.bodyUseTitle}。体卦属于【{bFlow.tiGuaElement}】，用卦属于【{bFlow.yongGuaElement}】。{bFlow.description}
                                    </p>
                                    <p>
                                      <b>终盘能量走向:</b> {biFlow.bodyUseTitle}。体卦属性固定，变用卦化入【{biFlow.yongGuaElement}】。{biFlow.description}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}

                        </div>

                        <div className="border-t border-stone-300 pt-3 flex justify-between text-[11px] text-stone-400 mt-2 font-serif">
                          <span>* 终局未远，顺心修行</span>
                          <span>命运之书 · 结卷</span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* ROUND 3: PAGES 5-6: INDEPTH EIGHT-TRIGRAMS DISSECTION & REF MANUAL */}
                  {activePageIndex === 2 && (
                    <motion.div 
                      key="page-group-3"
                      initial={{ opacity: 0, x: 25 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -25 }}
                      transition={{ duration: 0.4 }}
                      className="w-full h-full flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-stone-300"
                    >
                      {/* PAGE 5: HEXAGRAM CORRESPONDENCE & ELEMENT ANALYSIS */}
                      <div className="flex-1 p-5 md:p-8 flex flex-col justify-between text-[#2c2419] h-1/2 md:h-full overflow-y-auto scrollbar-thin scrollbar-thumb-stone-300">
                        <div className="space-y-4">
                          
                          <div className="flex justify-between items-center border-b border-stone-300 pb-1.5">
                            <span className="text-[10px] tracking-widest text-[#536142] font-serif font-bold">● 第三章 · 易学深度拆解</span>
                            <span className="text-[10px] text-stone-400 font-serif">第 伍 页</span>
                          </div>

                          <div>
                            <span className="text-[11px] text-[#536142] tracking-wider block font-serif uppercase">Manual Interpreter's Workstand</span>
                            <h3 className="text-xl font-serif text-stone-900 font-bold">卦体结构与生克研判</h3>
                            <div className="w-8 h-[2px] bg-[#536142] my-1"></div>
                          </div>

                          {/* Selected Hexagram Picker tabs */}
                          <div className="flex bg-stone-100 p-1 rounded border border-stone-250 font-serif text-xs">
                            <button 
                              onClick={() => setSelectedAnalysisHex('ben')}
                              className={`flex-1 py-1 rounded text-center font-bold transition-all cursor-pointer ${selectedAnalysisHex === 'ben' ? 'bg-[#536142] text-white shadow-sm' : 'text-stone-601 hover:text-stone-900'}`}
                            >
                              本卦 (现状之由)
                            </button>
                            <button 
                              onClick={() => setSelectedAnalysisHex('hu')}
                              className={`flex-1 py-1 rounded text-center font-bold transition-all cursor-pointer ${selectedAnalysisHex === 'hu' ? 'bg-[#536142] text-white shadow-sm' : 'text-stone-601 hover:text-stone-900'}`}
                            >
                              互卦 (过程机理)
                            </button>
                            <button 
                              onClick={() => setSelectedAnalysisHex('bian')}
                              className={`flex-1 py-1 rounded text-center font-bold transition-all cursor-pointer ${selectedAnalysisHex === 'bian' ? 'bg-[#536142] text-white shadow-sm' : 'text-stone-601 hover:text-stone-900'}`}
                            >
                              变卦 (命运终局)
                            </button>
                          </div>

                          {/* Active Analysis Panel */}
                          {(() => {
                            const activeHex = selectedAnalysisHex === 'ben' ? result.benGua : selectedAnalysisHex === 'hu' ? result.huGua : result.bianGua;
                            const uDetails = getTrigramDetails(activeHex.upper.name);
                            const lDetails = getTrigramDetails(activeHex.lower.name);
                            const shengKe = getInternalShengKe(activeHex.upper.name, activeHex.lower.name);
                            
                            // Plum Blossom Body-Use role mapping
                            const isLowerYong = result.movingLineIndex >= 1 && result.movingLineIndex <= 3;
                            let bodyUseInfo = "";

                            if (selectedAnalysisHex === 'ben') {
                              const tiTri = isLowerYong ? activeHex.upper : activeHex.lower;
                              const yongTri = isLowerYong ? activeHex.lower : activeHex.upper;
                              const E_ti = getTrigramElementSymbol(tiTri.name);
                              const E_yong = getTrigramElementSymbol(yongTri.name);
                              bodyUseInfo = `本卦动爻在 ${result.movingLineIndex} 爻，故【${tiTri.chineseName}】为体卦（无动爻，因静为主，代表自我、求测者），其五行为【${E_ti}】重在自身执持；【${yongTri.chineseName}】为用卦（含动爻，变通之主，代表外界势力、所起事理），其五行为【${E_yong}】。`;
                            } else if (selectedAnalysisHex === 'hu') {
                              bodyUseInfo = "互卦（由本卦之二、三、四爻与三、四、五爻交互构成）代表事物演进的发展中局过程。通常它没有独立的动爻，解卦人可以主卦之体卦作为体性，与互卦的五行相勘，看发展中有无暗中生扶或克制。";
                            } else {
                              const tiTri = isLowerYong ? activeHex.upper : activeHex.lower;
                              const yongTri = isLowerYong ? activeHex.lower : activeHex.upper;
                              const E_ti = getTrigramElementSymbol(tiTri.name);
                              const E_yong = getTrigramElementSymbol(yongTri.name);
                              bodyUseInfo = `变卦终局呈现动爻阴阳突变后的最终生态。体卦位置【${tiTri.chineseName}】（五行【${E_ti}】）属性不变，与之呼应的用卦则化入变卦【${yongTri.chineseName}】（五行【${E_yong}】），其五行变化揭示了趋势终点吉凶。`;
                            }

                            return (
                              <div className="space-y-3 text-xs font-serif leading-relaxed">
                                {/* Trigram Breakdown grids */}
                                <div className="grid grid-cols-2 gap-3 pb-1">
                                  {/* Upper card */}
                                  <div className="bg-stone-50 border border-stone-200 p-2.5 rounded-lg relative overflow-hidden">
                                    <div className="absolute top-1.5 right-2 text-stone-300 font-bold text-[9px] uppercase tracking-wider font-mono">上卦 (外)</div>
                                    <h4 className="text-xs font-bold text-[#536142] flex items-center gap-1.5 border-b border-stone-200 pb-1">
                                      <span className="text-sm text-red-900 font-semibold font-calligraphy">【{uDetails.name}】</span>
                                      <span>属 {uDetails.element} (象征{uDetails.nature})</span>
                                    </h4>
                                    <ul className="space-y-0.5 text-stone-605 text-[10.5px] mt-2">
                                      <li><b>卦象记法:</b> {uDetails.symbolType}</li>
                                      <li><b>家庭位类:</b> {uDetails.representPeople}</li>
                                      <li><b>身体位类:</b> {uDetails.representBody}</li>
                                      <li><b>空间方位:</b> {uDetails.direction}</li>
                                      <li><b>主司卦德:</b> {uDetails.virtue}</li>
                                    </ul>
                                  </div>

                                  {/* Lower card */}
                                  <div className="bg-stone-50 border border-stone-200 p-2.5 rounded-lg relative overflow-hidden">
                                    <div className="absolute top-1.5 right-2 text-stone-300 font-bold text-[9px] uppercase tracking-wider font-mono">下卦 (内)</div>
                                    <h4 className="text-xs font-bold text-[#536142] flex items-center gap-1.5 border-b border-stone-200 pb-1">
                                      <span className="text-sm text-red-900 font-semibold font-calligraphy">【{lDetails.name}】</span>
                                      <span>属 {lDetails.element} (象征{lDetails.nature})</span>
                                    </h4>
                                    <ul className="space-y-0.5 text-stone-605 text-[10.5px] mt-2">
                                      <li><b>卦象记法:</b> {lDetails.symbolType}</li>
                                      <li><b>家庭位类:</b> {lDetails.representPeople}</li>
                                      <li><b>身体位类:</b> {lDetails.representBody}</li>
                                      <li><b>空间方位:</b> {lDetails.direction}</li>
                                      <li><b>主司卦德:</b> {lDetails.virtue}</li>
                                    </ul>
                                  </div>
                                </div>

                                {/* Internal shengke component */}
                                <div className="bg-[#FAF6EC] border-l-3 border-[#536142] p-2.5 rounded-r shadow-xs">
                                  <span className="font-bold text-[#536142] text-[10.5px] block">⚔️ 卦内上下气机解析：<span className="bg-[#ecedea] text-stone-800 border border-stone-300 px-1.5 py-0.5 rounded ml-1 text-[9.5px] font-bold">{shengKe.title}</span></span>
                                  <p className="text-stone-700 text-[10.5px] leading-relaxed mt-1">{shengKe.description}</p>
                                </div>

                                {/* Body-Use Roles details */}
                                <div className="bg-amber-50/25 border border-amber-900/10 p-2.5 rounded text-[10.5px] text-stone-700">
                                  <span className="font-bold text-amber-950 block mb-0.5">🔍 本卦体用流转辨识手诀</span>
                                  <p className="leading-relaxed text-justify">{bodyUseInfo}</p>
                                </div>

                                {/* Explaining 64 Original details */}
                                <div className="bg-[#faf9f4] p-2.5 rounded border border-stone-205 leading-relaxed">
                                  <span className="font-bold text-stone-850 block text-[10.5px] mb-0.5">📖 【{activeHex.fullName}】本初古意解析：</span>
                                  <p className="text-red-950 font-bold text-[11px] pl-1.5 border-l-2 border-red-800/40 my-1">“{activeHex.guaCi}”</p>
                                  <p className="text-stone-605 text-[10.5px] leading-relaxed">{activeHex.description}</p>
                                </div>

                              </div>
                            );
                          })()}

                        </div>

                        <div className="border-t border-stone-300 pt-3 flex justify-between text-[11px] text-stone-400 mt-2 font-serif">
                          <span>* 体用生克，变化之轴</span>
                          <span>理象数精密演算</span>
                        </div>
                      </div>

                      {/* PAGE 6: BA GUA SHENGKE & CATEGORIES REFERENCE MANIFEST */}
                      <div className="flex-1 p-5 md:p-8 flex flex-col justify-between text-[#2c2419] h-1/2 md:h-full overflow-y-auto scrollbar-thin scrollbar-thumb-stone-300">
                        <div className="space-y-4">
                          
                          <div className="flex justify-between items-center border-b border-stone-300 pb-1.5">
                            <span className="text-[10px] tracking-widest text-[#536142] font-serif font-bold">● 万物类象秘典</span>
                            <span className="text-[10px] text-stone-400 font-serif">第 陆 页</span>
                          </div>

                          <div>
                            <span className="text-[11px] text-[#536142] tracking-wider block font-serif uppercase">The Eight Trigrams Dictionary</span>
                            <h3 className="text-xl font-serif text-stone-900 font-bold">八卦参断万物类象大表</h3>
                            <p className="text-[10px] text-stone-500 font-serif mt-1">
                              梅花易数重在以象取意，通神会理。下表已根据您首页求问的事象与分类，自动高亮标注了对应断爻的重要推论维度：
                            </p>
                          </div>

                          {/* Dynamic User Question & Category Highlight Details */}
                          <div className="bg-[#f0ece1]/80 border-l-3 border-[#536142] p-2.5 rounded-r text-xs font-serif text-stone-800 space-y-1">
                            <div>
                              <span>🏮 <b>求问心念：</b>「<span className="text-red-900 font-bold">{questionText || '占断乾坤综合气运'}</span>」</span>
                            </div>
                            <div className="text-[10px] text-stone-505 flex items-center gap-1.5">
                              <span>🧭 <b>分析维度：</b></span>
                              <span className="bg-[#536142] text-amber-50 px-1.5 py-0.2 rounded font-bold text-[9px]">
                                {questionCategory === 'career' ? '事业求财 (卦德 & 五行)' :
                                 questionCategory === 'marriage' ? '婚姻情感 (家庭人物)' :
                                 questionCategory === 'health' ? '身体健康 (生理器官)' :
                                 questionCategory === 'travel' ? '出行游历 (方位)' :
                                 '综合气运'}
                              </span>
                            </div>
                          </div>

                          {/* Traditional Compact Table */}
                          <div className="border border-stone-300 rounded overflow-hidden font-serif">
                            <table className="w-full text-left border-collapse bg-white leading-relaxed text-[10px]">
                              <thead>
                                <tr className="bg-stone-100 text-stone-800 uppercase font-bold tracking-wider border-b border-stone-300">
                                  <th className="p-1.5 px-2 border-r border-stone-200">卦象</th>
                                  <th className={`p-1.5 px-1.5 border-r border-stone-200 ${questionCategory === 'career' ? 'bg-amber-100/90 text-amber-950 font-extrabold border-l border-r border-amber-300' : ''}`}>五行</th>
                                  <th className="p-1.5 px-1.5 border-r border-stone-200">自然</th>
                                  <th className={`p-1.5 px-2 border-r border-stone-200 ${questionCategory === 'marriage' ? 'bg-amber-100/95 text-amber-950 font-extrabold border-l border-r border-amber-300' : ''}`}>家庭人物</th>
                                  <th className={`p-1.5 px-2 border-r border-stone-200 ${questionCategory === 'health' ? 'bg-amber-100/95 text-amber-950 font-extrabold border-l border-r border-amber-300' : ''}`}>生理器官</th>
                                  <th className={`p-1.5 px-2 border-r border-stone-200 ${questionCategory === 'travel' ? 'bg-amber-100/95 text-amber-950 font-extrabold border-l border-r border-amber-300' : ''}`}>方位</th>
                                  <th className={`p-1.5 px-1.5 ${questionCategory === 'career' ? 'bg-amber-100/90 text-amber-950 font-extrabold border-l border-r border-amber-300' : ''}`}>卦德</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-stone-200 text-stone-700">
                                <tr className="hover:bg-amber-50/10">
                                  <td className="p-1.5 font-bold text-red-905 border-r border-stone-200">☰ 乾卦 (一)</td>
                                  <td className={`p-1.5 border-r border-stone-200 text-amber-805 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>金</td>
                                  <td className="p-1.5 border-r border-stone-200">天</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'marriage' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>父亲、领袖、君长</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'health' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>头部、大脑、骨骼</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'travel' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>西北</td>
                                  <td className={`p-1.5 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>刚健</td>
                                </tr>
                                <tr className="hover:bg-amber-50/10 bg-stone-50/40">
                                  <td className="p-1.5 font-bold text-red-905 border-r border-stone-200">☱ 兑卦 (二)</td>
                                  <td className={`p-1.5 border-r border-stone-200 text-amber-805 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>金</td>
                                  <td className="p-1.5 border-r border-stone-200">泽</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'marriage' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>少女、歌伎、公关</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'health' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>口舌、咽喉、牙肺</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'travel' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>正西</td>
                                  <td className={`p-1.5 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>喜悦</td>
                                </tr>
                                <tr className="hover:bg-amber-50/10">
                                  <td className="p-1.5 font-bold text-red-905 border-r border-stone-200">☲ 离卦 (三)</td>
                                  <td className={`p-1.5 border-r border-stone-200 text-rose-800 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>火</td>
                                  <td className="p-1.5 border-r border-stone-200">火</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'marriage' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>中女、文士、美人</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'health' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>眼目、心脏、小肠</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'travel' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>正南</td>
                                  <td className={`p-1.5 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>附丽</td>
                                </tr>
                                <tr className="hover:bg-amber-50/10 bg-stone-50/40">
                                  <td className="p-1.5 font-bold text-red-905 border-r border-stone-200">☳ 震卦 (四)</td>
                                  <td className={`p-1.5 border-r border-stone-200 text-emerald-800 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>木</td>
                                  <td className="p-1.5 border-r border-stone-200">雷</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'marriage' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>长男、武职、发令者</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'health' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>足部、左胁、肝胆</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'travel' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>正东</td>
                                  <td className={`p-1.5 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>奋动</td>
                                </tr>
                                <tr className="hover:bg-amber-50/10">
                                  <td className="p-1.5 font-bold text-red-905 border-r border-stone-200">☴ 巽卦 (五)</td>
                                  <td className={`p-1.5 border-r border-stone-200 text-emerald-800 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>木</td>
                                  <td className="p-1.5 border-r border-stone-200">风</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'marriage' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>长女、商贾、传道者</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'health' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>股臀、呼吸、胆气</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'travel' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>东南</td>
                                  <td className={`p-1.5 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>顺入</td>
                                </tr>
                                <tr className="hover:bg-amber-50/10 bg-stone-50/40">
                                  <td className="p-1.5 font-bold text-red-905 border-r border-stone-200">☵ 坎卦 (六)</td>
                                  <td className={`p-1.5 border-r border-stone-200 text-indigo-805 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>水</td>
                                  <td className="p-1.5 border-r border-stone-200">水</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'marriage' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>中男、险者、江湖客</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'health' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>耳朵、肾脏、泌尿</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'travel' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>正北</td>
                                  <td className={`p-1.5 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>险陷</td>
                                </tr>
                                <tr className="hover:bg-amber-50/10">
                                  <td className="p-1.5 font-bold text-red-905 border-r border-stone-200">☶ 艮卦 (七)</td>
                                  <td className={`p-1.5 border-r border-stone-200 text-[#854d0e] ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>土</td>
                                  <td className="p-1.5 border-r border-stone-200">山</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'marriage' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>少男、修道、山林者</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'health' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>双手、背部、脾指</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'travel' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>东北</td>
                                  <td className={`p-1.5 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>静止</td>
                                </tr>
                                <tr className="hover:bg-amber-50/10 bg-stone-50/40">
                                  <td className="p-1.5 font-bold text-red-905 border-r border-stone-200">☷ 坤卦 (八)</td>
                                  <td className={`p-1.5 border-r border-stone-200 text-[#854d0e] ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>土</td>
                                  <td className="p-1.5 border-r border-stone-200">地</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'marriage' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>母亲、臣下、农夫</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'health' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>腹部、脾胃、皮肤</td>
                                  <td className={`p-1.5 border-r border-stone-200 ${questionCategory === 'travel' ? 'bg-amber-55/65 font-bold text-amber-900' : ''}`}>西南</td>
                                  <td className={`p-1.5 ${questionCategory === 'career' ? 'bg-amber-50/70 font-bold text-amber-900' : ''}`}>柔顺</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>

                          <div className="bg-stone-50 border border-stone-250 p-2 text-[10px] text-stone-600 leading-relaxed italic text-justify">
                            💡 <b>断卦点拨：</b>例如：若震木逢乾金克制（金克木、下克上），其卦德即说明外界刚健压制自身顺遂；配合您首页求问的主旨维度，详析表格中高亮之重要列以参透造化玄机，通融类象！
                          </div>

                        </div>

                        <div className="border-t border-stone-300 pt-3 flex justify-between text-[11px] text-stone-400 mt-2 font-serif">
                          <span>* 参赞乾坤，万象归一</span>
                          <span>万物卦象类引</span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* ROUND 4: PAGES 7-8: AI GRAND PROPHECY POETRY AND ADVICES */}
                  {activePageIndex === 3 && (
                    <motion.div 
                      key="page-group-4"
                      initial={{ opacity: 0, x: 25 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -25 }}
                      transition={{ duration: 0.4 }}
                      className="w-full h-full flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-stone-300"
                    >
                      {/* PAGE 7: THE AI POETRY & GRAND QUOTE SUMMARY */}
                      <div className="flex-1 p-5 md:p-8 flex flex-col justify-between text-stone-850 h-1/2 md:h-full overflow-y-auto scrollbar-thin scrollbar-thumb-stone-300">
                        <div className="space-y-4">
                          
                          <div className="flex justify-between items-center border-b border-stone-300 pb-1.5">
                            <span className="text-[10px] tracking-widest text-[#a8201a] font-serif font-bold">● 第四章 · 天音示谕</span>
                            <span className="text-[10px] text-stone-400 font-serif">第 柒 页</span>
                          </div>

                          {aiData ? (
                            <div className="space-y-6 text-center">
                              
                              <div className="py-2">
                                <span className="text-[10px] text-stone-400 font-serif tracking-[0.4em] uppercase block mb-1">PROPHETIC VERDICT</span>
                                <h4 className="text-3xl font-calligraphy text-red-800 tracking-widest my-2 animate-pulse">
                                  「 {aiData.summary} 」
                                </h4>
                                <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-red-800 to-transparent mx-auto mt-2"></div>
                              </div>

                              {/* Classical vertical styled poem stanzas box */}
                              <div className="bg-[#fdf9f0] border-2 border-double border-[#a8201a]/30 p-5 rounded-lg max-w-xs mx-auto shadow-inner relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-8 h-8 opacity-5">☯</div>
                                <span className="text-[9px] text-red-800 font-serif tracking-widest block mb-1">--- 天机判词诗诀 ---</span>
                                <div className="text-2xl font-serif text-stone-800 leading-loose whitespace-pre-line tracking-[0.15em] border-l border-r border-[#a8201a]/15 px-4 font-bold my-2">
                                  {aiData.poem}
                                </div>
                                <span className="text-[8px] text-stone-400 font-serif block mt-1">命运之河 · 波澜自见</span>
                              </div>

                              {/* I Ching core reference comment */}
                              <div className="bg-stone-50 border border-stone-200 rounded p-3 text-stone-700 text-xs font-serif text-justify leading-relaxed max-w-sm mx-auto">
                                <span className="text-red-800 font-bold block mb-0.5">周易之精髓点论：</span>
                                {aiData.guaCi}
                              </div>

                            </div>
                          ) : (
                            <div className="py-12 text-center space-y-4">
                              <div className="w-12 h-12 border-2 border-red-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
                              <p className="text-xs text-stone-500 font-serif">天界灵犀传引中，天道书契缓刻...</p>
                            </div>
                          )}

                        </div>

                        <div className="border-t border-stone-300 pt-3 flex justify-between text-[11px] text-stone-400 mt-2 font-serif">
                          <span>* 心有灵犀，天机昭降</span>
                          <span>玄妙诗篇释断</span>
                        </div>
                      </div>

                      {/* PAGE 8: AI DETAILED COMMENTARY & GUIDES */}
                      <div className="flex-1 p-5 md:p-8 flex flex-col justify-between text-[#2c2419] h-1/2 md:h-full overflow-y-auto scrollbar-thin scrollbar-thumb-stone-300">
                        <div className="space-y-4">
                          
                          <div className="flex justify-between items-center border-b border-stone-300 pb-1.5">
                            <span className="text-[10px] tracking-widest text-amber-800 font-serif font-bold">● 趋吉避凶密卷</span>
                            <span className="text-[10px] text-stone-400 font-serif">第 捌 页</span>
                          </div>

                          {aiData ? (
                            <div className="space-y-4 text-stone-800 font-serif text-xs md:text-sm text-justify leading-relaxed">
                              
                              <div className="space-y-1">
                                <span className="text-[10px] text-red-800 tracking-wider block font-serif uppercase">Detailed Destiny Commentary</span>
                                <h4 className="text-xl font-serif text-stone-900 font-medium">命运详解</h4>
                                <div className="w-6 h-[1.5px] bg-red-800 my-1"></div>
                              </div>

                              <p className="bg-[#FAF6EC] pr-1 whitespace-pre-line text-stone-700 leading-6">
                                {aiData.interpretation}
                              </p>

                              {/* Action advices highlight */}
                              <div className="bg-[#f0ece1]/80 border-l-3 border-[#a8201a] p-4 rounded-r-lg mt-3">
                                <span className="font-bold text-[#a8201a] text-xs block mb-1">💡 避险趋吉天机要领：</span>
                                <p className="text-stone-700 text-xs leading-relaxed italic">
                                  {aiData.advice}
                                </p>
                              </div>

                            </div>
                          ) : (
                            <div className="py-12 text-center space-y-4">
                              <div className="h-4 bg-stone-250 w-2/3 rounded animate-pulse mx-auto"></div>
                              <div className="h-20 bg-stone-250 w-full rounded animate-pulse"></div>
                              <div className="h-12 bg-stone-250 w-3/4 rounded animate-pulse mx-auto"></div>
                            </div>
                          )}

                        </div>

                        <div className="border-t border-stone-300 pt-3 flex justify-between text-[11px] text-stone-400 mt-2 font-serif">
                          <span>* 终局未远，顺心修行</span>
                          <span>命运之书 · 结卷</span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                </AnimatePresence>

              </div>

              {/* Lower Page Navigation Controls (Traditional Corner ribbon markers) */}
              <div className="absolute left-1/2 -translate-x-1/2 bottom-3 flex items-center gap-6 z-30 font-serif">
                <button 
                  onClick={() => activePageIndex > 0 && setActivePageIndex(prev => prev - 1)}
                  disabled={activePageIndex === 0}
                  className={`px-4 py-1.5 border border-stone-600 rounded bg-stone-900/90 text-xs text-amber-100 hover:text-white hover:bg-stone-850 shadow transition-all flex items-center gap-1 cursor-pointer disabled:opacity-30 disabled:pointer-events-none`}
                >
                  ◀ 翻至上一卷
                </button>
                
                <span className="text-xs text-stone-300 font-bold tracking-widest bg-stone-950/80 px-3 py-1 rounded-full border border-white/5 shadow">
                  卷 <b>{activePageIndex === 0 ? '壹' : activePageIndex === 1 ? '贰' : activePageIndex === 2 ? '叁' : '肆'}</b> / 肆
                </span>

                <button 
                  onClick={() => activePageIndex < 3 && setActivePageIndex(prev => prev + 1)}
                  disabled={activePageIndex === 3}
                  className={`px-4 py-1.5 border border-stone-600 rounded bg-stone-900/90 text-xs text-amber-100 hover:text-white hover:bg-stone-850 shadow transition-all flex items-center gap-1 cursor-pointer disabled:opacity-30 disabled:pointer-events-none`}
                >
                  翻至下一卷 ▶
                </button>
              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center py-4 bg-black/20 text-stone-600 text-[10px] font-serif tracking-widest border-t border-white/5">
        <p>「 天道流演，乾坤自息。命运之言，常系身行。」 · 命运之书印证</p>
      </footer>

    </div>
  );
};

export default App;
