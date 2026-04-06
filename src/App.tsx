/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { Search, ShieldAlert, Play, MessageSquare, Send, Loader2, Info, X, Flame, Droplets, Lock, BookOpen, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

// --- Data Structure ---
interface Equipment {
  id: string;
  name: string;
  description: string;
  youtubeId: string;
  icon: any;
  color: string;
}

const equipmentData: Equipment[] = [
  {
    id: '1',
    name: 'إنذار حريق',
    description: 'ده الجهاز اللي بيحس بالدخان أو الحرارة أول ما تحصل حريقة، وبيضرب سرينة قوية عشان ينبه الناس تخلي المكان فوراً. لازم يتجرب كل فترة ونتاكد إن البطاريات بتاعته شغالة.',
    youtubeId: 'pS-XoB_E_9U',
    icon: Flame,
    color: 'bg-red-500',
  },
  {
    id: '2',
    name: 'طلمبات الحريق',
    description: 'دي القلب النابض لشبكة الحريق، وظيفتها تضخ الميه بضغط عالي جداً للمواسير والرشاشات عشان تطفي الحريقة في أسرع وقت. لازم صيانة دورية وتجربة أسبوعية للطلمبة الديزل والكهرباء.',
    youtubeId: '8Tuc3WTuKpw',
    icon: Droplets,
    color: 'bg-blue-500',
  },
  {
    id: '3',
    name: 'إنذار سرقة',
    description: 'جهاز بيعتمد على حساسات حركة أو حساسات فتح الأبواب والشبابيك، أول ما حد غريب يحاول يدخل المكان بيضرب إنذار وممكن يبعت رسالة لصاحب المكان أو الأمن.',
    youtubeId: '6X_x5_8Y_8Y',
    icon: Lock,
    color: 'bg-black',
  },
  {
    id: '4',
    name: 'تعليمات السلامة',
    description: 'مجموعة من القواعد الأساسية لحماية الأرواح والممتلكات، زي لبس مهمات الوقاية الشخصية (خوذة، فيست، سيفتي) والالتزام بلوحات الإرشاد والتحذير في كل مكان.',
    youtubeId: 'BLjoWjCrDqg',
    icon: BookOpen,
    color: 'bg-green-600',
  }
];

// --- AI Service ---
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export default function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<Equipment | null>(null);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Filter equipment based on search
  const filteredEquipment = useMemo(() => {
    if (!searchTerm.trim()) return [];
    return equipmentData.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  const handleAiSearch = async () => {
    if (!aiQuery.trim()) return;
    
    setIsLoadingAi(true);
    setAiResponse('');
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `أنت خبير في السلامة والصحة المهنية. أجب على السؤال التالي بالعامية المصرية الفنية المبسطة: ${aiQuery}`,
      });
      setAiResponse(response.text || "عذراً، لم أستطع الحصول على إجابة حالياً.");
    } catch (error) {
      console.error("AI Error:", error);
      setAiResponse("حصل مشكلة في الاتصال بالذكاء الاصطناعي، جرب تاني كمان شوية.");
    } finally {
      setIsLoadingAi(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-black font-sans pb-20" dir="rtl">
      {/* Header */}
      <header className="bg-red-600 text-white pt-8 pb-12 px-6 rounded-b-[40px] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-12 -mb-12 blur-xl" />
        
        <div className="max-w-md mx-auto relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                <ShieldAlert size={28} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight leading-none">مسؤول السلامة</h1>
                <p className="text-red-100 text-xs mt-1 opacity-80">دليلك الفني للوقاية والأمان</p>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative group">
            <input
              type="text"
              placeholder="ابحث عن أجهزة السلامة..."
              className="w-full p-4 pr-12 rounded-2xl border-none bg-white text-black focus:ring-4 focus:ring-red-400/30 transition-all outline-none text-lg shadow-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-red-600 transition-colors" size={24} />
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 -mt-6 relative z-20">
        {/* Search Results Overlay */}
        <AnimatePresence>
          {searchTerm && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute left-6 right-6 top-0 bg-white rounded-2xl shadow-2xl border border-gray-100 z-30 overflow-hidden"
            >
              {filteredEquipment.length > 0 ? (
                <div className="p-2">
                  {filteredEquipment.map(item => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setSelectedItem(item);
                        setSearchTerm('');
                      }}
                      className="w-full flex items-center gap-4 p-4 hover:bg-red-50 transition-colors rounded-xl text-right"
                    >
                      <div className={`${item.color} p-2 rounded-lg text-white`}>
                        <item.icon size={20} />
                      </div>
                      <span className="font-bold text-lg flex-1">{item.name}</span>
                      <Play size={16} className="text-red-600" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-gray-400">
                  <p>مفيش نتائج للبحث ده..</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Grid */}
        <div className="grid grid-cols-2 gap-4 mt-4">
          {equipmentData.map((item) => (
            <motion.button
              key={item.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedItem(item)}
              className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 flex flex-col items-center text-center gap-4 transition-shadow hover:shadow-md"
            >
              <div className={`${item.color} w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg`}>
                <item.icon size={32} />
              </div>
              <h3 className="font-bold text-gray-800 text-lg">{item.name}</h3>
            </motion.button>
          ))}
        </div>

        {/* Welcome Message */}
        <div className="mt-10 text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-2">أهلاً بك يا بطل السلامة</h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            ابحث عن شرح اى جهاز يخص السلامة والصحة والمهنية
          </p>
        </div>
      </main>

      {/* Details Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-white w-full max-w-md rounded-t-[40px] sm:rounded-[40px] overflow-hidden relative z-10 shadow-2xl max-h-[90vh] flex flex-col"
            >
              <div className="p-6 flex justify-between items-center border-b border-gray-50">
                <div className="flex items-center gap-3">
                  <div className={`${selectedItem.color} p-2 rounded-xl text-white`}>
                    <selectedItem.icon size={24} />
                  </div>
                  <h2 className="font-bold text-2xl">{selectedItem.name}</h2>
                </div>
                <button 
                  onClick={() => setSelectedItem(null)}
                  className="bg-gray-100 p-2 rounded-full text-gray-500 hover:text-black transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="bg-red-50 p-5 rounded-3xl mb-6 flex gap-4">
                  <div className="bg-red-100 p-2 rounded-xl text-red-600 shrink-0 h-fit">
                    <Info size={20} />
                  </div>
                  <p className="text-gray-700 leading-relaxed text-lg">
                    {selectedItem.description}
                  </p>
                </div>

                <div className="relative aspect-video rounded-[32px] overflow-hidden bg-black shadow-2xl ring-1 ring-black/5">
                  <iframe
                    className="absolute inset-0 w-full h-full"
                    src={`https://www.youtube.com/embed/${selectedItem.youtubeId}`}
                    title={selectedItem.name}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Action Button (FAB) */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-8 left-8 w-16 h-16 bg-red-600 text-white rounded-full shadow-2xl flex items-center justify-center z-50 border-4 border-white"
      >
        <HelpCircle size={32} />
      </motion.button>

      {/* AI Chat Drawer */}
      <AnimatePresence>
        {isChatOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsChatOpen(false)}
              className="fixed inset-0 bg-black/60 z-[110] backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-white z-[120] rounded-t-[40px] max-h-[85vh] flex flex-col shadow-2xl"
            >
              <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mt-4 mb-2" />
              <div className="p-6 border-b flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-red-600 p-2 rounded-xl text-white shadow-lg shadow-red-200">
                    <MessageSquare size={24} />
                  </div>
                  <div>
                    <h2 className="font-bold text-xl">خبير السلامة الذكي</h2>
                    <p className="text-gray-400 text-xs">اسأل أي حاجة وهرد عليك فوراً</p>
                  </div>
                </div>
                <button onClick={() => setIsChatOpen(false)} className="p-2 text-gray-400 hover:text-black transition-colors">
                  <X size={28} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 min-h-[300px]">
                {aiResponse && (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-gray-100 p-5 rounded-3xl rounded-tr-none text-gray-800 text-lg leading-relaxed shadow-sm"
                  >
                    {aiResponse}
                  </motion.div>
                )}
                {isLoadingAi && (
                  <div className="flex justify-center py-8">
                    <Loader2 className="animate-spin text-red-600" size={40} />
                  </div>
                )}
                {!aiResponse && !isLoadingAi && (
                  <div className="text-center py-16">
                    <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <HelpCircle size={40} className="text-red-600 opacity-50" />
                    </div>
                    <p className="text-gray-400 px-8">أنا هنا عشان أساعدك في أي سؤال يخص السلامة والصحة المهنية. اتفضل اسأل!</p>
                  </div>
                )}
              </div>

              <div className="p-6 border-t bg-gray-50 pb-10">
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="اكتب سؤالك هنا..."
                    className="flex-1 p-4 rounded-2xl border border-gray-200 focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all shadow-inner bg-white"
                    value={aiQuery}
                    onChange={(e) => setAiQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAiSearch()}
                  />
                  <button 
                    onClick={handleAiSearch}
                    disabled={isLoadingAi || !aiQuery.trim()}
                    className="bg-red-600 text-white p-4 rounded-2xl hover:bg-red-700 disabled:bg-gray-300 transition-all shadow-lg shadow-red-200 active:scale-95"
                  >
                    <Send size={24} />
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom Branding */}
      <div className="text-center py-6 opacity-30">
        <p className="text-[10px] font-black tracking-[0.3em] uppercase text-gray-400">
          Safety First • السلامة أولاً
        </p>
      </div>
    </div>
  );
}
