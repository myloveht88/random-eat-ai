import React, { useState, useRef, useEffect } from 'react';
import { motion, useAnimation, AnimatePresence } from 'motion/react';
import { Utensils, Coins, RefreshCw, Plus, Trash2, Play } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Snack {
  id: string;
  name: string;
  color: string;
  category: 'snack' | 'meal';
}

const DEFAULT_ITEMS: Snack[] = [
  // Snacks
  { id: 's1', name: '炸鸡', color: '#FF6B6B', category: 'snack' },
  { id: 's2', name: '奶茶', color: '#4ECDC4', category: 'snack' },
  { id: 's3', name: '章鱼小丸子', color: '#FFE66D', category: 'snack' },
  { id: 's4', name: '煎饼果子', color: '#F368E0', category: 'snack' },
  // Meals
  { id: 'm1', name: '火锅', color: '#EE5253', category: 'meal' },
  { id: 'm2', name: '和牛烧肉', color: '#FF9F43', category: 'meal' },
  { id: 'm3', name: '寿司大餐', color: '#54a0ff', category: 'meal' },
  { id: 'm4', name: '海鲜大咖', category: 'meal', color: '#5f27cd' },
];

const COLORS = [
  '#FF6B6B', '#4ECDC4', '#FFE66D', '#FF9F43', '#EE5253', 
  '#F368E0', '#54a0ff', '#5f27cd', '#00d2d3', '#ff9ff3'
];

export default function App() {
  const [allItems, setAllItems] = useState<Snack[]>(DEFAULT_ITEMS);
  const [activeCategory, setActiveCategory] = useState<'snack' | 'meal'>('snack');
  const [newSnackName, setNewSnackName] = useState('');
  const [minBudget, setMinBudget] = useState(10);
  const [maxBudget, setMaxBudget] = useState(50);
  
  // Filter items based on active category
  const snacks = allItems.filter(item => item.category === activeCategory);

  const [isSpinning, setIsSpinning] = useState(false);
  const [isBudgetRolling, setIsBudgetRolling] = useState(false);
  const [currentRollingBudget, setCurrentRollingBudget] = useState(0);
  const [result, setResult] = useState<{ snack: Snack; amount: number } | null>(null);
  const [rotation, setRotation] = useState(0);
  const controls = useAnimation();

  // Update budget defaults when category changes
  useEffect(() => {
    if (activeCategory === 'snack') {
      setMinBudget(5);
      setMaxBudget(30);
    } else {
      setMinBudget(50);
      setMaxBudget(300);
    }
    setResult(null);
  }, [activeCategory]);

  const spin = async () => {
    if (isSpinning || snacks.length === 0) return;

    setIsSpinning(true);
    setIsBudgetRolling(true);
    setResult(null);

    // 1. Draw Budget First (Animation)
    const finalAmount = Math.floor(Math.random() * (maxBudget - minBudget + 1)) + minBudget;
    
    // Rolling budget effect
    const rollingDuration = 1500; // 1.5s for budget
    const startTime = Date.now();
    
    const rollBudget = () => {
      const now = Date.now();
      const elapsed = now - startTime;
      if (elapsed < rollingDuration) {
        setCurrentRollingBudget(Math.floor(Math.random() * (maxBudget - minBudget + 1)) + minBudget);
        requestAnimationFrame(rollBudget);
      } else {
        setCurrentRollingBudget(finalAmount);
        setIsBudgetRolling(false);
      }
    };
    rollBudget();

    // 2. Wheel Spin (Starts with budget, but takes longer)
    const extraRotations = 6 + Math.random() * 4;
    const newRotation = rotation + extraRotations * 360;
    
    await controls.start({
      rotate: newRotation,
      transition: { duration: 4, ease: [0.15, 0, 0.15, 1] }
    });

    setRotation(newRotation);
    setIsSpinning(false);

    // Calculate winning snack
    const actualRotation = newRotation % 360;
    const segmentAngle = 360 / snacks.length;
    const winningIndex = Math.floor(((360 - (actualRotation % 360)) % 360) / segmentAngle);
    const winningSnack = snacks[winningIndex];

    setResult({ snack: winningSnack, amount: finalAmount });
    
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: [winningSnack.color, '#FFFFFF', '#FFD700']
    });
  };

  const addSnack = () => {
    if (!newSnackName.trim()) return;
    const newItem: Snack = {
      id: Date.now().toString(),
      name: newSnackName.trim(),
      color: COLORS[allItems.length % COLORS.length],
      category: activeCategory
    };
    setAllItems([...allItems, newItem]);
    setNewSnackName('');
  };

  const removeSnack = (id: string) => {
    setAllItems(allItems.filter(s => s.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#2D3436] font-sans selection:bg-[#FF9F43]/30">
      {/* Header */}
      <header className="py-8 px-4 text-center">
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="inline-flex items-center gap-2 px-4 py-1 bg-white rounded-full shadow-sm border border-[#FF9F43]/20 mb-4"
        >
          <Utensils className="w-4 h-4 text-[#FF9F43]" />
          <span className="text-xs font-bold tracking-widest uppercase text-[#FF9F43]">Snack Roulette</span>
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-[#2D3436]">
          今天吃什么？<span className="text-[#FF9F43]">抽个奖吧！</span>
        </h1>

        {/* Category Toggle */}
        <div className="mt-8 flex justify-center gap-4">
          <button
            onClick={() => setActiveCategory('snack')}
            className={`px-6 py-2 rounded-full font-bold transition-all ${
              activeCategory === 'snack' 
                ? 'bg-[#FF9F43] text-white shadow-lg shadow-[#FF9F43]/30 scale-105' 
                : 'bg-white text-gray-400 border border-gray-200 hover:border-[#FF9F43]/50'
            }`}
          >
            🍟 随便吃点 (小吃)
          </button>
          <button
            onClick={() => setActiveCategory('meal')}
            className={`px-6 py-2 rounded-full font-bold transition-all ${
              activeCategory === 'meal' 
                ? 'bg-[#EE5253] text-white shadow-lg shadow-[#EE5253]/30 scale-105' 
                : 'bg-white text-gray-400 border border-gray-200 hover:border-[#EE5253]/50'
            }`}
          >
            🍱 正经吃饭 (大餐)
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Left Column: Wheel */}
        <div className="lg:col-span-7 flex flex-col items-center">
          {/* Budget Rolling Display */}
          <div className="mb-8 h-20 flex flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              {isBudgetRolling || (isSpinning && !result) ? (
                <motion.div
                  key="rolling"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col items-center"
                >
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">正在抽取预算...</span>
                  <div className="text-4xl font-black text-[#FF9F43] tabular-nums">
                    ¥{currentRollingBudget}
                  </div>
                </motion.div>
              ) : result ? (
                <motion.div
                  key="final"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center"
                >
                  <span className="text-xs font-bold text-[#FF9F43] uppercase tracking-widest mb-1">抽中预算！</span>
                  <div className="text-4xl font-black text-[#2D3436]">
                    ¥{result.amount}
                  </div>
                </motion.div>
              ) : (
                <div className="text-gray-300 text-sm font-medium italic">点击 SPIN 开始抽取金额和小吃</div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative w-full max-w-[500px] aspect-square">
            {/* Pointer */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20">
              <div className="w-8 h-10 bg-[#2D3436] clip-path-pointer shadow-lg" />
            </div>

            {/* Wheel Container */}
            <motion.div 
              animate={controls}
              className="w-full h-full rounded-full border-[12px] border-[#2D3436] shadow-2xl overflow-hidden relative bg-white"
              style={{ rotate: rotation }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                {snacks.map((snack, i) => {
                  const angle = 360 / snacks.length;
                  const startAngle = i * angle;
                  const endAngle = (i + 1) * angle;
                  
                  // SVG Arc calculation
                  const x1 = 50 + 50 * Math.cos((Math.PI * startAngle) / 180);
                  const y1 = 50 + 50 * Math.sin((Math.PI * startAngle) / 180);
                  const x2 = 50 + 50 * Math.cos((Math.PI * endAngle) / 180);
                  const y2 = 50 + 50 * Math.sin((Math.PI * endAngle) / 180);
                  
                  const largeArcFlag = angle > 180 ? 1 : 0;
                  const d = `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

                  return (
                    <g key={snack.id}>
                      <path d={d} fill={snack.color} stroke="white" strokeWidth="0.5" />
                      <text
                        x="75"
                        y="50"
                        fill="white"
                        fontSize="4"
                        fontWeight="bold"
                        textAnchor="middle"
                        transform={`rotate(${startAngle + angle / 2}, 50, 50)`}
                        className="pointer-events-none select-none"
                        style={{ textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}
                      >
                        {snack.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
              
              {/* Center Cap */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-[#2D3436] rounded-full border-4 border-white shadow-inner flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full" />
              </div>
            </motion.div>

            {/* Spin Button Overlay */}
            <button
              onClick={spin}
              disabled={isSpinning}
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-24 h-24 rounded-full bg-[#2D3436] text-white font-black text-xl shadow-xl transition-transform active:scale-90 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center justify-center gap-1 border-4 border-white`}
            >
              {isSpinning ? <RefreshCw className="animate-spin" /> : 'SPIN'}
            </button>
          </div>

          {/* Result Display */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: 20 }}
                className="mt-12 p-8 bg-white rounded-3xl shadow-xl border-4 border-[#2D3436] text-center relative overflow-hidden"
              >
                <div 
                  className="absolute top-0 left-0 w-full h-2" 
                  style={{ backgroundColor: result.snack.color }} 
                />
                <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">今日推荐</p>
                <h2 className="text-5xl font-black mb-4" style={{ color: result.snack.color }}>
                  {result.snack.name}
                </h2>
                <div className="flex items-center justify-center gap-2 text-2xl font-bold bg-[#FFF9F0] py-3 px-6 rounded-2xl border-2 border-dashed border-[#FF9F43]/30">
                  <Coins className="text-[#FF9F43]" />
                  <span>预算: <span className="text-[#FF9F43]">¥{result.amount}</span></span>
                </div>
                <button 
                  onClick={() => setResult(null)}
                  className="mt-6 text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors"
                >
                  再抽一次
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: Settings */}
        <div className="lg:col-span-5 space-y-8">
          {/* Budget Range Settings */}
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Coins className="w-5 h-5 text-[#FF9F43]" />
              金额范围设置
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase">最低金额 (¥)</label>
                <input
                  type="number"
                  value={minBudget}
                  onChange={(e) => setMinBudget(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF9F43]/50 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase">最高金额 (¥)</label>
                <input
                  type="number"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(Math.max(minBudget, parseInt(e.target.value) || 0))}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF9F43]/50 transition-all"
                />
              </div>
            </div>
          </section>

          <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#FF9F43]" />
              自定义{activeCategory === 'snack' ? '小吃' : '大餐'}清单
            </h3>
            
            <div className="flex gap-2 mb-6">
              <input
                type="text"
                value={newSnackName}
                onChange={(e) => setNewSnackName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSnack()}
                placeholder={`输入想吃的${activeCategory === 'snack' ? '小吃' : '大餐'}...`}
                className="flex-1 px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF9F43]/50 transition-all"
              />
              <button
                onClick={addSnack}
                className="bg-[#FF9F43] text-white p-3 rounded-xl hover:bg-[#EE8E32] transition-colors shadow-md shadow-[#FF9F43]/20"
              >
                <Plus />
              </button>
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {snacks.map((snack) => (
                <motion.div
                  layout
                  key={snack.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-transparent hover:border-gray-200 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: snack.color }} />
                    <span className="font-medium">{snack.name}</span>
                  </div>
                  <button
                    onClick={() => removeSnack(snack.id)}
                    className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </div>
            
            {snacks.length < 2 && (
              <p className="mt-4 text-xs text-red-500 font-medium">
                * 至少需要 2 个选项才能转动转盘
              </p>
            )}
          </section>

          <section className="bg-[#2D3436] p-6 rounded-3xl text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
                <Play className="w-4 h-4 text-[#FF9F43]" />
                使用说明
              </h3>
              <ul className="text-sm text-gray-400 space-y-2 list-disc list-inside">
                <li>点击转盘中心的 "SPIN" 开始抽奖</li>
                <li>系统会随机为你选择一个小吃和预算金额</li>
                <li>你可以在右侧添加或删除你喜欢的小吃</li>
                <li>祝你用餐愉快！🍜</li>
              </ul>
            </div>
            <div className="absolute -bottom-4 -right-4 opacity-10">
              <Utensils className="w-32 h-32" />
            </div>
          </section>
        </div>
      </main>

      <style>{`
        .clip-path-pointer {
          clip-path: polygon(0% 0%, 100% 0%, 50% 100%);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E2E8F0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #CBD5E0;
        }
      `}</style>
    </div>
  );
}
