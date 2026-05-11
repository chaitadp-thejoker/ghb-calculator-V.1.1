/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  X, 
  Landmark, 
  TrendingUp, 
  Wallet, 
  PiggyBank, 
  Trophy, 
  BarChart3, 
  Edit3, 
  ArrowLeftRight, 
  Pointer, 
  Calculator, 
  Info,
  ChevronDown,
  LineChart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types & Constants ---

type Screen = 'INPUT' | 'RESULT' | 'COMPARISON';

interface Product {
  id: string;
  name: string;
  category: string;
  interestRate: number; // percentage per year
  totalUnits?: number; // total units in the pool
  ticketPrice?: number; // price per unit/ticket
  guaranteedPrizePerUnit?: number;
  prizeUnitSize?: number;
  bonusPrizePerUnit?: number;
  bonusUnitSize?: number;
  bonusPrizePerUnit2?: number;
  bonusUnitSize2?: number;
  taxRate?: number; // decimal (e.g. 0.15)
  isMonthlyInterest?: boolean;
  minDeposit: number;
  increment: number;
  durationMonths: number;
  interestType?: 'DEFAULT' | 'JAO_SUA' | 'WELFARE';
}

const PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'สลากออมทรัพย์ ธอส. ชุดทองกวาวมั่งมี',
    category: 'LOTTERY',
    interestRate: 0.30,
    totalUnits: 20000000,
    ticketPrice: 1000,
    guaranteedPrizePerUnit: 50,
    prizeUnitSize: 100000,
    bonusPrizePerUnit: 100,
    bonusUnitSize: 1000000,
    minDeposit: 1000,
    increment: 1000,
    durationMonths: 12,
  },
  {
    id: 'p2',
    name: 'สลากออมทรัพย์ ธอส. ชุดเบญจมาศเพิ่มทรัพย์',
    category: 'LOTTERY',
    interestRate: 1.20,
    totalUnits: 6000,
    ticketPrice: 5000000,
    bonusPrizePerUnit: 500,
    bonusUnitSize: 500000000,
    bonusPrizePerUnit2: 5000,
    bonusUnitSize2: 5000000000,
    isMonthlyInterest: true,
    minDeposit: 5000000,
    increment: 5000000,
    durationMonths: 12,
  },
  {
    id: 'p3',
    name: 'เงินฝากประจำพิเศษ 12 เดือน',
    category: 'FIXED',
    interestRate: 1.00,
    taxRate: 0.15,
    minDeposit: 10000,
    increment: 1000,
    durationMonths: 12,
  },
  {
    id: 'p4',
    name: 'เงินฝากออมทรัพย์เจ้าสัว',
    category: 'SAVINGS',
    interestRate: 1.20, // Base rate for display
    isMonthlyInterest: true,
    minDeposit: 10000,
    increment: 1000,
    durationMonths: 12,
    interestType: 'JAO_SUA'
  },
  {
    id: 'p5',
    name: 'เงินฝาก GHB Welfare Savings',
    category: 'SAVINGS',
    interestRate: 1.55, // Base rate for display
    isMonthlyInterest: true,
    minDeposit: 10000,
    increment: 1000,
    durationMonths: 12,
    interestType: 'WELFARE'
  }
];

// --- Components ---

const AppHeader = ({ onBack }: { onBack?: () => void }) => (
  <div className="banner-gradient relative overflow-hidden pt-4 pb-4 px-6 text-white border-b-4 border-ghb-blue">
    {onBack && (
      <button 
        onClick={onBack}
        className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center bg-ghb-blue hover:bg-ghb-deep rounded-full shadow-lg z-30 transition-all active:scale-95"
      >
        <X size={18} strokeWidth={2.5} />
      </button>
    )}
    <div className="relative z-10 flex flex-col gap-3">
      <div className="flex flex-col justify-center">
        <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/80 leading-none mb-1.5">GH BANK</span>
        <h1 className="text-lg font-bold leading-none tracking-tight drop-shadow-sm">
          ระบบคำนวณผลตอบแทน
        </h1>
      </div>
      
      <div className="flex items-center gap-2">
        <div className="h-1 w-6 bg-white/40 rounded-full"></div>
        <p className="text-xs font-medium opacity-90 truncate">
          สลากออมทรัพย์ และ เงินฝากออมทรัพย์ ธอส.
        </p>
      </div>
    </div>
    
    <div className="absolute right-[-8px] top-1/2 -translate-y-1/2 opacity-[0.08] pointer-events-none">
      <Landmark size={110} />
    </div>
  </div>
);

export default function App() {
  const [screen, setScreen] = useState<Screen>('INPUT');
  const [comparisonProductId, setComparisonProductId] = useState<string>('p2');
  const [formData, setFormData] = useState({
    category: 'LOTTERY',
    productId: 'p1',
    amount: 1000000,
    duration: 12,
    durationUnit: 'months'
  });

  const selectedProduct = useMemo(() => 
    PRODUCTS.find(p => p.id === formData.productId) || PRODUCTS[0]
  , [formData.productId]);

  // Update duration when product changes
  React.useEffect(() => {
    setFormData(prev => ({
      ...prev,
      duration: selectedProduct.durationMonths
    }));
  }, [selectedProduct]);

  const isAmountInvalid = useMemo(() => {
    return formData.amount < selectedProduct.minDeposit || formData.amount % selectedProduct.increment !== 0;
  }, [formData.amount, selectedProduct]);

  const allCalculations = useMemo(() => {
    return PRODUCTS.map(product => {
      const years = product.durationMonths / 12;
      const months = product.durationMonths;

      let grossInterest = 0;
      let effectiveRate = product.interestRate;

      if (product.interestType === 'JAO_SUA') {
        const threshold = 5000000;
        if (formData.amount <= threshold) {
          grossInterest = formData.amount * (1.20 / 100) * years;
          effectiveRate = 1.20;
        } else {
          const firstPart = threshold * (1.20 / 100) * years;
          const secondPart = (formData.amount - threshold) * (1.40 / 100) * years;
          grossInterest = firstPart + secondPart;
          effectiveRate = (grossInterest / formData.amount / years) * 100;
        }
      } else if (product.interestType === 'WELFARE') {
        const threshold = 10000000;
        if (formData.amount <= threshold) {
          effectiveRate = 1.55;
        } else {
          effectiveRate = 0.80;
        }
        grossInterest = formData.amount * (effectiveRate / 100) * years;
      } else {
        grossInterest = formData.amount * (product.interestRate / 100) * years;
      }

      const tax = grossInterest * (product.taxRate || 0);
      const netInterest = grossInterest - tax;
      
      const baseMonthlyPrize = (product.guaranteedPrizePerUnit && product.prizeUnitSize) 
        ? Math.floor(formData.amount / product.prizeUnitSize) * product.guaranteedPrizePerUnit 
        : 0;
      
      const bonusMonthlyPrize = (product.bonusPrizePerUnit && product.bonusUnitSize)
        ? Math.floor(formData.amount / product.bonusUnitSize) * product.bonusPrizePerUnit
        : 0;
      
      const bonusMonthlyPrize2 = (product.bonusPrizePerUnit2 && product.bonusUnitSize2)
        ? Math.floor(formData.amount / product.bonusUnitSize2) * product.bonusPrizePerUnit2
        : 0;

      const monthlyPrize = baseMonthlyPrize + bonusMonthlyPrize + bonusMonthlyPrize2;
      
      const totalPrizes = monthlyPrize * months;
      const totalReturn = netInterest + totalPrizes;
      const equivalentRate = (totalReturn / formData.amount / years) * 100;

      const prizeChance = (product.totalUnits && product.ticketPrice)
        ? ((formData.amount / product.ticketPrice) / product.totalUnits) * 100
        : 0;

      return {
        ...product,
        interest: netInterest,
        monthlyInterest: netInterest / months,
        tax,
        monthlyPrize,
        totalPrizes,
        totalReturn,
        equivalentRate,
        prizeChance
      };
    });
  }, [formData.amount]);

  const bestValueProductId = useMemo(() => {
    return [...allCalculations].sort((a, b) => b.totalReturn - a.totalReturn)[0]?.id;
  }, [allCalculations]);

  const handleCalculate = () => setScreen('RESULT');
  const handleEdit = () => setScreen('INPUT');
  const handleCompare = () => {
    // Default comparison product to something other than the selected one if possible
    const other = PRODUCTS.find(p => p.id !== formData.productId);
    if (other) setComparisonProductId(other.id);
    setScreen('COMPARISON');
  };

  const currentCalculation = useMemo(() => 
    allCalculations.find(c => c.id === formData.productId)!
  , [allCalculations, formData.productId]);

  const eligibleComparisonProducts = useMemo(() => {
    return PRODUCTS.filter(p => p.id !== formData.productId && formData.amount >= p.minDeposit);
  }, [formData.productId, formData.amount]);

  const comparisonCalculation = useMemo(() => {
    const calc = allCalculations.find(c => c.id === comparisonProductId);
    // If current comparison product is not eligible, pick the first eligible one
    if (!calc || formData.amount < calc.minDeposit) {
      const firstEligible = allCalculations.find(c => c.id !== formData.productId && formData.amount >= c.minDeposit);
      return firstEligible || null;
    }
    return calc;
  }, [allCalculations, comparisonProductId, formData.productId, formData.amount]);

  const bestBetweenTwo = useMemo(() => {
    if (!comparisonCalculation) return currentCalculation.id;
    return currentCalculation.totalReturn >= comparisonCalculation.totalReturn 
      ? currentCalculation.id 
      : comparisonCalculation.id;
  }, [currentCalculation, comparisonCalculation]);

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col bg-bg-light relative">
      <AnimatePresence mode="wait">
        {screen === 'INPUT' && (
          <motion.div 
            key="input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col flex-grow"
          >
            <AppHeader />

            <main className="flex-grow p-6 space-y-6">
              <section className="space-y-2">
                <label className="block text-sm font-semibold text-ghb-blue">1. หมวดหมู่ผลิตภัณฑ์</label>
                <div className="relative">
                  <select 
                    value={formData.category}
                    onChange={(e) => {
                      const newCategory = e.target.value;
                      const firstProd = PRODUCTS.find(p => p.category === newCategory);
                      setFormData({
                        ...formData, 
                        category: newCategory, 
                        productId: firstProd?.id || formData.productId
                      });
                    }}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3.5 appearance-none focus:ring-2 focus:ring-ghb-blue focus:border-ghb-blue outline-none transition-all ios-shadow text-base"
                  >
                    <option value="LOTTERY">สลากออมทรัพย์</option>
                    <option value="SAVINGS">เงินฝากออมทรัพย์</option>
                    <option value="FIXED">เงินฝากประจำ</option>
                  </select>
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                    <ChevronDown size={20} className="text-slate-400" />
                  </div>
                </div>
              </section>

              <section className="space-y-2">
                <label className="block text-sm font-semibold text-ghb-blue">2. ประเภทผลิตภัณฑ์</label>
                <div className="relative">
                  <select 
                    value={formData.productId}
                    onChange={(e) => setFormData({...formData, productId: e.target.value})}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3.5 appearance-none focus:ring-2 focus:ring-ghb-blue focus:border-ghb-blue outline-none transition-all ios-shadow text-base"
                  >
                    {PRODUCTS.filter(p => p.category === formData.category).map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                    <ChevronDown size={20} className="text-slate-400" />
                  </div>
                </div>
              </section>

              <section className="space-y-2">
                <label className="block text-sm font-semibold text-ghb-blue">3. จำนวนเงินฝาก (บาท)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                    <span className="text-lg font-bold text-slate-400">฿</span>
                  </div>
                  <input 
                    type="text"
                    inputMode="numeric"
                    value={formData.amount.toLocaleString()}
                    onChange={(e) => {
                      const val = e.target.value.replace(/,/g, '');
                      if (!isNaN(Number(val))) {
                        setFormData({...formData, amount: Number(val)});
                      }
                    }}
                    className={`w-full bg-white border rounded-xl pl-10 pr-4 py-4 text-xl font-bold placeholder:text-slate-300 focus:ring-2 focus:ring-ghb-blue focus:border-ghb-blue outline-none transition-all ios-shadow ${isAmountInvalid ? 'border-red-500 text-red-500' : 'border-slate-200 text-slate-800'}`}
                    placeholder="0"
                  />
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(selectedProduct.id === 'p2' 
                    ? [5000000, 50000000, 500000000, 5000000000] 
                    : [100000, 500000, 1000000, 10000000]
                  ).map(val => (
                    <button 
                      key={val}
                      onClick={() => setFormData({...formData, amount: val})}
                      className={`text-[10px] px-3 py-1.5 rounded-full border transition-colors ${formData.amount === val ? 'bg-ghb-blue text-white border-ghb-blue' : 'bg-white text-slate-500 border-slate-200 hover:border-ghb-blue'}`}
                    >
                      {val.toLocaleString()}
                    </button>
                  ))}
                </div>
                <div className="px-1 space-y-1">
                  <p className={`text-[11px] font-medium ${isAmountInvalid ? 'text-red-500' : 'text-slate-400'}`}>
                    จำนวนเงินฝากขั้นต่ำ: ฿{selectedProduct.minDeposit.toLocaleString()}
                  </p>
                  {formData.amount % selectedProduct.increment !== 0 && (
                    <p className="text-[11px] font-medium text-red-500">
                      ต้องเพิ่มขึ้นทีละ ฿{selectedProduct.increment.toLocaleString()}
                    </p>
                  )}
                </div>
              </section>

              <section className="space-y-2">
                <label className="block text-sm font-semibold text-ghb-blue">4. ระยะเวลาฝาก (เดือน)</label>
                <div className="relative">
                  <input 
                    type="number"
                    value={formData.duration}
                    disabled
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-500 cursor-not-allowed outline-none transition-all ios-shadow"
                    placeholder="จำนวนเดือน"
                  />
                </div>
              </section>

              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
                <Info size={20} className="text-ghb-blue shrink-0" />
                <p className="text-xs leading-relaxed text-slate-600">
                  ผลตอบแทนคำนวณจากอัตราดอกเบี้ยปัจจุบัน และยังไม่รวมเงินรางวัลที่อาจได้รับสำหรับผลิตภัณฑ์ประเภทสลาก
                </p>
              </div>
            </main>

            <footer className="bg-white/80 backdrop-blur-lg border-t border-slate-200 z-20 max-w-md mx-auto w-full">
              <div className="p-4 pb-8">
                <button 
                  onClick={handleCalculate}
                  disabled={isAmountInvalid}
                  className={`w-full text-white font-bold py-4 rounded-xl shadow-lg transition-transform active:scale-[0.98] flex items-center justify-center gap-2 ${isAmountInvalid ? 'bg-slate-300 cursor-not-allowed shadow-none' : 'bg-ghb-orange hover:bg-orange-600 shadow-orange-500/20'}`}
                >
                  <Calculator size={20} />
                  คำนวณผลตอบแทน
                </button>
              </div>
            </footer>
          </motion.div>
        )}

        {screen === 'RESULT' && (
          <motion.div 
            key="result"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex flex-col flex-grow"
          >
            <AppHeader onBack={() => setScreen('INPUT')} />
            
            <main className="p-4 space-y-4">
              <div className="bg-ghb-blue rounded-xl p-6 text-white ios-shadow relative overflow-hidden">
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/5 rounded-full"></div>
                <div className="relative z-10">
                  <p className="text-white/70 text-sm font-medium mb-1">ผลตอบแทนรวม</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold">฿ {currentCalculation.totalReturn.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    <span className="text-white/60 text-sm">บาท</span>
                  </div>
                  <div className="mt-4 flex items-center gap-2 bg-white/10 w-fit px-3 py-1.5 rounded-full text-xs border border-white/10">
                    <TrendingUp size={14} className="text-ghb-orange" />
                    <span className="font-medium">เทียบเท่า {currentCalculation.equivalentRate.toFixed(2)}% ต่อปี</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl ios-shadow divide-y divide-slate-100 overflow-hidden">
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-ghb-blue/10 flex items-center justify-center text-ghb-blue">
                      <Wallet size={24} />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tight">ประเภทบัญชี</p>
                      <p className="font-bold text-sm text-ghb-blue">{selectedProduct.name}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">จำนวนเงินฝาก</span>
                    <span className="font-semibold text-slate-900">฿ {formData.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">ระยะเวลาฝาก</span>
                    <span className="font-semibold text-slate-900">{formData.duration} {formData.durationUnit === 'months' ? 'เดือน' : 'ปี'}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">อัตราดอกเบี้ย</span>
                    <span className="font-semibold text-ghb-blue">
                      {currentCalculation.interestType === 'JAO_SUA' || currentCalculation.interestType === 'WELFARE' 
                        ? currentCalculation.equivalentRate.toFixed(2) 
                        : selectedProduct.interestRate.toFixed(2)}% ต่อปี
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-slate-50/50">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase mb-4 flex items-center gap-1.5">
                    <PiggyBank size={14} /> รายละเอียดเพิ่มเติม
                  </h3>
                  <div className="space-y-3">
                    {selectedProduct.category === 'LOTTERY' && (
                      <>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-slate-600">เงินรางวัลการันตี / เดือน</span>
                          <span className="font-bold text-ghb-orange">฿ {currentCalculation.monthlyPrize.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-slate-600">เงินรางวัลรวม / ต่อปี</span>
                          <span className="font-bold text-ghb-orange">฿ {currentCalculation.totalPrizes.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-600">ดอกเบี้ยที่จะได้รับ (สุทธิ)</span>
                      <span className="font-bold text-slate-900">฿ {currentCalculation.interest.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                    {currentCalculation.isMonthlyInterest && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-600">ดอกเบี้ย / เดือน</span>
                        <span className="font-bold text-ghb-blue">฿ {currentCalculation.monthlyInterest.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      </div>
                    )}
                    {currentCalculation.tax > 0 && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-600">ภาษีหัก ณ ที่จ่าย (15%)</span>
                        <span className="font-bold text-red-500">- ฿ {currentCalculation.tax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-600">ผลตอบแทนรวม</span>
                      <span className="font-bold text-ghb-blue">฿ {currentCalculation.totalReturn.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                    {currentCalculation.prizeChance > 0 && (
                      <div className="flex justify-between items-center text-sm pt-3 border-t border-slate-200">
                        <span className="text-slate-600 flex items-center gap-1.5">
                          <Trophy size={18} className="text-ghb-orange" />
                          โอกาสถูกรางวัลที่ 1
                        </span>
                        <span className="font-bold text-ghb-blue">{parseFloat(currentCalculation.prizeChance.toFixed(10))}%</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4">
                  <div className="bg-ghb-blue/5 border border-ghb-blue/10 p-3 rounded-lg flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <BarChart3 size={18} className="text-ghb-blue" />
                      <span className="text-xs font-bold text-slate-700">อัตราดอกเบี้ยเทียบเท่าต่อปี</span>
                    </div>
                    <span className="text-lg font-bold text-ghb-blue">{currentCalculation.equivalentRate.toFixed(4)}% <span className="text-[10px] font-normal opacity-70">/ ปี</span></span>
                  </div>
                </div>
              </div>

              <div className="px-4 py-4">
                <p className="text-[10px] text-slate-400 leading-relaxed text-center">
                  *ผลลัพธ์ที่แสดงเป็นเพียงการประมาณการเบื้องต้นตามเงื่อนไขของธนาคาร ผลตอบแทนจริงอาจเปลี่ยนแปลงตามประกาศอัตราดอกเบี้ยและผลการออกรางวัลสลากออมทรัพย์ เงื่อนไขเป็นไปตามที่ธนาคารกำหนด
                </p>
              </div>
            </main>

            <footer className="bg-white/95 backdrop-blur-md border-t border-slate-200 p-4 pb-10 space-y-4 max-w-md mx-auto z-40 w-full">
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={handleEdit}
                  className="flex items-center justify-center gap-2 py-3 px-2 border-2 border-ghb-blue rounded-lg font-bold text-ghb-blue hover:bg-ghb-blue/5 transition-colors active:scale-[0.98]"
                >
                  <Edit3 size={20} />
                  แก้ไขข้อมูล
                </button>
                <button 
                  onClick={handleCompare}
                  className="flex items-center justify-center gap-2 py-3 px-2 border-2 border-ghb-blue rounded-lg font-bold text-ghb-blue hover:bg-ghb-blue/5 transition-colors active:scale-[0.98]"
                >
                  <ArrowLeftRight size={20} />
                  เปรียบเทียบ
                </button>
              </div>
              <button 
                onClick={() => window.open('https://apps.apple.com/th/app/ghb-all-gen/id6443715847', '_blank')}
                className="w-full py-4 px-2 btn-gradient-orange text-white rounded-lg font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              >
                <Pointer size={20} />
                เปิดบัญชี / ซื้อสลากฯ
              </button>
              <div className="flex items-center justify-center gap-2 pt-1 opacity-70">
                <Landmark size={16} className="text-slate-500" />
                <span className="text-[10px] font-bold tracking-tight uppercase text-slate-500">ดำเนินการต่อผ่านแอป mobile banking</span>
              </div>
            </footer>
          </motion.div>
        )}

        {screen === 'COMPARISON' && (
          <motion.div 
            key="comparison"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="flex flex-col flex-grow"
          >
            <AppHeader onBack={() => setScreen('RESULT')} />
            
            <main className="p-4 flex-grow">
              <div className="flex items-center justify-between mb-4 px-1 mt-2">
                <h2 className="text-lg font-bold text-ghb-blue flex items-center gap-2">
                  <ArrowLeftRight size={20} className="text-ghb-blue" />
                  สรุปการเปรียบเทียบ
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                {/* Left Side: Selected Product */}
                <div className={`bg-white rounded-2xl ios-shadow border flex flex-col overflow-hidden relative ${currentCalculation.id === bestBetweenTwo ? 'border-2 border-ghb-orange' : 'border-slate-100'}`}>
                  {currentCalculation.id === bestBetweenTwo && (
                    <div className="absolute top-0 right-0 bg-ghb-orange text-white text-[9px] font-bold px-2 py-1 rounded-bl-lg shadow-sm z-10">
                      คุ้มค่าที่สุด
                    </div>
                  )}
                  <div className={`p-3 border-b ${currentCalculation.id === bestBetweenTwo ? 'bg-orange-50 border-orange-100' : 'bg-slate-50 border-slate-100'}`}>
                    <p className={`text-[10px] font-bold uppercase tracking-tighter ${currentCalculation.id === bestBetweenTwo ? 'text-ghb-orange' : 'text-slate-400'}`}>
                      {currentCalculation.category === 'LOTTERY' ? 'สลากออมทรัพย์' : currentCalculation.category === 'SAVINGS' ? 'เงินฝากออมทรัพย์' : 'เงินฝากประจำ'}
                    </p>
                    <h3 className="text-sm font-bold text-ghb-blue truncate">{currentCalculation.name}</h3>
                  </div>
                  <div className={`p-3 flex-grow space-y-4 ${currentCalculation.id === bestBetweenTwo ? 'bg-orange-50/30' : ''}`}>
                    <div>
                      <p className="text-[10px] text-slate-400">เงินต้น</p>
                      <p className="text-xs font-bold">{formData.amount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">ดอกเบี้ยต่อปี</p>
                      <p className="text-xs font-bold text-ghb-blue">
                        {currentCalculation.interestType === 'JAO_SUA' || currentCalculation.interestType === 'WELFARE'
                          ? currentCalculation.equivalentRate.toFixed(2)
                          : currentCalculation.interestRate.toFixed(2)}%
                      </p>
                    </div>
                    {currentCalculation.isMonthlyInterest && (
                      <div>
                        <p className="text-[10px] text-slate-400">ดอกเบี้ย / เดือน</p>
                        <p className="text-xs font-bold text-ghb-blue">฿{currentCalculation.monthlyInterest.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-[10px] text-slate-400">โอกาสถูกรางวัลที่ 1</p>
                      <p className="text-xs font-bold text-slate-400">
                        {currentCalculation.prizeChance > 0 ? parseFloat(currentCalculation.prizeChance.toFixed(10)) + '%' : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">รางวัลการันตี / เดือน</p>
                      <p className="text-xs font-bold">
                        {currentCalculation.monthlyPrize > 0 ? '฿' + currentCalculation.monthlyPrize.toLocaleString() : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">ภาษีหัก ณ ที่จ่าย</p>
                      <p className={`text-xs font-bold ${currentCalculation.tax > 0 ? 'text-red-500' : 'text-slate-400'}`}>
                        {currentCalculation.tax > 0 ? '฿' + currentCalculation.tax.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '-'}
                      </p>
                    </div>
                    <div className={`pt-2 border-t ${currentCalculation.id === bestBetweenTwo ? 'border-orange-100 bg-orange-100/30 -mx-3 px-3' : 'border-slate-50'}`}>
                      <p className={`text-[10px] font-bold ${currentCalculation.id === bestBetweenTwo ? 'text-ghb-orange' : 'text-slate-500'}`}>ผลตอบแทนรวม</p>
                      <p className={`text-sm font-black ${currentCalculation.id === bestBetweenTwo ? 'text-ghb-orange' : 'text-slate-700'}`}>
                        ฿{currentCalculation.totalReturn.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </p>
                      <p className={`text-[9px] ${currentCalculation.id === bestBetweenTwo ? 'text-ghb-blue font-medium' : 'text-slate-400'}`}>
                        ({currentCalculation.equivalentRate.toFixed(4)}% ต่อปี)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Side: Comparison Product Selector */}
                {comparisonCalculation ? (
                  <div className={`bg-white rounded-2xl ios-shadow border flex flex-col overflow-hidden relative ${comparisonCalculation.id === bestBetweenTwo ? 'border-2 border-ghb-orange' : 'border-slate-100'}`}>
                    {comparisonCalculation.id === bestBetweenTwo && (
                      <div className="absolute top-0 right-0 bg-ghb-orange text-white text-[9px] font-bold px-2 py-1 rounded-bl-lg shadow-sm z-10">
                        คุ้มค่าที่สุด
                      </div>
                    )}
                    <div className={`p-3 border-b ${comparisonCalculation.id === bestBetweenTwo ? 'bg-orange-50 border-orange-100' : 'bg-slate-50 border-slate-100'}`}>
                      <div className="relative">
                        <select 
                          value={comparisonCalculation.id}
                          onChange={(e) => setComparisonProductId(e.target.value)}
                          className="w-full bg-transparent text-sm font-bold text-ghb-blue outline-none appearance-none pr-6 truncate"
                        >
                          {eligibleComparisonProducts.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                        <ChevronDown size={14} className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                      <p className={`text-[10px] font-bold uppercase tracking-tighter mt-1 ${comparisonCalculation.id === bestBetweenTwo ? 'text-ghb-orange' : 'text-slate-400'}`}>
                        {comparisonCalculation.category === 'LOTTERY' ? 'สลากออมทรัพย์' : comparisonCalculation.category === 'SAVINGS' ? 'เงินฝากออมทรัพย์' : 'เงินฝากประจำ'}
                      </p>
                    </div>
                    <div className={`p-3 flex-grow space-y-4 ${comparisonCalculation.id === bestBetweenTwo ? 'bg-orange-50/30' : ''}`}>
                      <div>
                        <p className="text-[10px] text-slate-400">เงินต้น</p>
                        <p className="text-xs font-bold">{formData.amount.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">ดอกเบี้ยต่อปี</p>
                        <p className="text-xs font-bold text-ghb-blue">
                          {comparisonCalculation.interestType === 'JAO_SUA' || comparisonCalculation.interestType === 'WELFARE'
                            ? comparisonCalculation.equivalentRate.toFixed(2)
                            : comparisonCalculation.interestRate.toFixed(2)}%
                        </p>
                      </div>
                      {comparisonCalculation.isMonthlyInterest && (
                        <div>
                          <p className="text-[10px] text-slate-400">ดอกเบี้ย / เดือน</p>
                          <p className="text-xs font-bold text-ghb-blue">฿{comparisonCalculation.monthlyInterest.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-[10px] text-slate-400">โอกาสถูกรางวัลที่ 1</p>
                        <p className="text-xs font-bold text-slate-400">
                          {comparisonCalculation.prizeChance > 0 ? parseFloat(comparisonCalculation.prizeChance.toFixed(10)) + '%' : '-'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">รางวัลการันตี / เดือน</p>
                        <p className="text-xs font-bold">
                          {comparisonCalculation.monthlyPrize > 0 ? '฿' + comparisonCalculation.monthlyPrize.toLocaleString() : '-'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">ภาษีหัก ณ ที่จ่าย</p>
                        <p className={`text-xs font-bold ${comparisonCalculation.tax > 0 ? 'text-red-500' : 'text-slate-400'}`}>
                          {comparisonCalculation.tax > 0 ? '฿' + comparisonCalculation.tax.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '-'}
                        </p>
                      </div>
                      <div className={`pt-2 border-t ${comparisonCalculation.id === bestBetweenTwo ? 'border-orange-100 bg-orange-100/30 -mx-3 px-3' : 'border-slate-50'}`}>
                        <p className={`text-[10px] font-bold ${comparisonCalculation.id === bestBetweenTwo ? 'text-ghb-orange' : 'text-slate-500'}`}>ผลตอบแทนรวม</p>
                        <p className={`text-sm font-black ${comparisonCalculation.id === bestBetweenTwo ? 'text-ghb-orange' : 'text-slate-700'}`}>
                          ฿{comparisonCalculation.totalReturn.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </p>
                        <p className={`text-[9px] ${comparisonCalculation.id === bestBetweenTwo ? 'text-ghb-blue font-medium' : 'text-slate-400'}`}>
                          ({comparisonCalculation.equivalentRate.toFixed(4)}% ต่อปี)
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-50 rounded-2xl border border-dashed border-slate-200 flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                      <Info size={24} />
                    </div>
                    <p className="text-xs font-bold text-slate-500 mb-1">ไม่พบผลิตภัณฑ์</p>
                    <p className="text-[10px] text-slate-400 leading-tight">
                      ที่มียอดเงินฝากขั้นต่ำ<br/>สอดคล้องกับจำนวนเงินที่ระบุ
                    </p>
                  </div>
                )}
              </div>

              <div className="bg-blue-50 p-4 rounded-xl border border-ghb-blue/10">
                <h3 className="text-xs font-bold text-ghb-blue mb-2 flex items-center gap-1">
                  <Info size={14} /> หมายเหตุ
                </h3>
                <p className="text-[10px] text-slate-600 leading-relaxed">
                  • การคำนวณเงินรางวัล 0.001% อ้างอิงจากโอกาสการถูกรางวัลต่อหน่วยต่อหนึ่งงวด<br/>
                  • ผลตอบแทนรวมคำนวณจากดอกเบี้ยเมื่อครบกำหนดและประมาณการเงินรางวัลขั้นต่ำตามสถิติ<br/>
                  • เงื่อนไขเป็นไปตามที่ธนาคารกำหนด
                </p>
              </div>
            </main>

            <footer className="bg-white/95 backdrop-blur-md border-t border-slate-200 p-4 pb-8 max-w-md mx-auto z-40 w-full">
              <div className="space-y-4">
                <button 
                  onClick={() => window.open('https://apps.apple.com/th/app/ghb-all-gen/id6443715847', '_blank')}
                  className="w-full py-4 px-2 btn-gradient-orange text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                >
                  <Wallet size={20} />
                  เปิดบัญชี / ซื้อสลากฯ
                </button>
                <div className="flex items-center justify-center gap-2 pt-1 opacity-70">
                  <Landmark size={16} className="text-slate-500" />
                  <span className="text-[10px] font-bold tracking-tight text-ghb-blue">ดำเนินการต่อผ่านแอป GHB ALL GEN</span>
                </div>
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
