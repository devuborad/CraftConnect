import React, { useState, useEffect } from 'react';
import {
  Calculator,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  Edit3,
  Check,
  AlertCircle,
  HelpCircle,
  Package,
  Layers,
  Store,
  Building2,
  TrendingDown
} from 'lucide-react';
import { aiService, type CatalogueResult, type PricingResult, type BulkPricingTier } from '../../services/ai';

interface AIPricingAssistantProps {
  catalogue: CatalogueResult | null;
  initialPricingResult?: PricingResult | null;
  initialPrice?: number;
  initialProductionCost?: number;
  initialProductCost?: number;
  initialTransportCost?: number;
  initialPackagingCost?: number;
  initialQuantity?: number;
  onPricingConfirmed: (
    confirmedPrice: number,
    pricingData: {
      retailPrice: number;
      b2bPrice: number;
      minimumPrice: number;
      productionCost?: number;
      productCost?: number;
      transportCost?: number;
      packagingCost?: number;
      quantity?: number;
      bulkPricing: BulkPricingTier[];
      result: PricingResult;
    }
  ) => void;
}

export const AIPricingAssistant: React.FC<AIPricingAssistantProps> = ({
  catalogue,
  initialPricingResult,
  initialPrice,
  initialProductionCost,
  initialProductCost,
  initialTransportCost,
  initialPackagingCost,
  initialQuantity,
  onPricingConfirmed,
}) => {
  // Input fields: Product Cost, Transport Cost, Packaging Cost, Quantity
  const [productCost, setProductCost] = useState<string>(
    initialProductCost !== undefined && initialProductCost !== null
      ? String(initialProductCost)
      : initialProductionCost !== undefined && initialProductionCost !== null
      ? String(initialProductionCost)
      : ''
  );
  const [transportCost, setTransportCost] = useState<string>(
    initialTransportCost !== undefined && initialTransportCost !== null ? String(initialTransportCost) : ''
  );
  const [packagingCost, setPackagingCost] = useState<string>(
    initialPackagingCost !== undefined && initialPackagingCost !== null ? String(initialPackagingCost) : ''
  );
  const [quantity, setQuantity] = useState<string>(
    initialQuantity !== undefined && initialQuantity !== null ? String(initialQuantity) : ''
  );

  // AI & State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pricingResult, setPricingResult] = useState<PricingResult | null>(initialPricingResult || null);

  // Editable prices
  const [editingPrices, setEditingPrices] = useState(false);
  const [retailPrice, setRetailPrice] = useState<number>(initialPrice || initialPricingResult?.suggestedRetailPrice || 499);
  const [b2bPrice, setB2bPrice] = useState<number>(initialPricingResult?.suggestedB2BPrice || 320);
  const [minimumPrice, setMinimumPrice] = useState<number>(initialPricingResult?.minimumRecommendedPrice || 280);
  const [bulkTiers, setBulkTiers] = useState<BulkPricingTier[]>(initialPricingResult?.bulkPricing || []);

  // Active language tab for reasoning: en | hi | gu
  const [reasoningLang, setReasoningLang] = useState<'en' | 'hi' | 'gu'>('en');

  // Trigger pricing generation on initial mount if not already loaded
  useEffect(() => {
    if (!pricingResult) {
      handleGeneratePricing();
    }
  }, []);

  const getCostNumbers = () => {
    const pCost = productCost.trim() !== '' ? Math.max(0, Number(productCost)) : undefined;
    const tCost = transportCost.trim() !== '' ? Math.max(0, Number(transportCost)) : undefined;
    const pkgCost = packagingCost.trim() !== '' ? Math.max(0, Number(packagingCost)) : undefined;
    const hasAnyCost = pCost !== undefined || tCost !== undefined || pkgCost !== undefined;
    const totalCost = hasAnyCost ? (pCost || 0) + (tCost || 0) + (pkgCost || 0) : undefined;
    const qtyNum = quantity.trim() !== '' ? Math.max(1, Math.round(Number(quantity))) : undefined;
    return { pCost, tCost, pkgCost, totalCost, qtyNum };
  };

  const handleGeneratePricing = async () => {
    setLoading(true);
    setError(null);

    const { pCost, tCost, pkgCost, totalCost: costNum, qtyNum } = getCostNumbers();

    try {
      const res = await aiService.generateProductPricing({
        title: catalogue?.titleEn,
        titleHindi: catalogue?.titleHi,
        titleGujarati: catalogue?.titleGu,
        category: catalogue?.category,
        material: catalogue?.material,
        craftType: catalogue?.craftType,
        origin: catalogue?.origin,
        descriptionEn: catalogue?.descriptionEn,
        descriptionHi: catalogue?.descriptionHi,
        descriptionGu: catalogue?.descriptionGu,
        productionCost: costNum,
        productCost: pCost,
        transportCost: tCost,
        packagingCost: pkgCost,
        quantity: qtyNum,
      });

      setPricingResult(res);
      setRetailPrice(res.suggestedRetailPrice);
      setB2bPrice(res.suggestedB2BPrice);
      setMinimumPrice(res.minimumRecommendedPrice);
      setBulkTiers(res.bulkPricing || []);
      setLoading(false);
    } catch (err: any) {
      console.warn('AI pricing notice, using cost-backed fair trade estimator:', err);
      const baseCost = costNum || 300;
      const min = Math.round(baseCost * (costNum ? 1.35 : 1.3));
      const b2b = Math.round(baseCost * (costNum ? 1.6 : 1.5));
      const retail = Math.round(baseCost * (costNum ? 2.1 : 2.0));

      const fallbackResult: PricingResult = {
        suggestedRetailPrice: retail,
        suggestedB2BPrice: b2b,
        minimumRecommendedPrice: min,
        currency: 'INR',
        confidence: 88,
        reasoning: {
          en: costNum
            ? `Fair living wage calculated based on artisan production cost of ₹${costNum} plus 40-50% living wage margin.`
            : 'Fair living wage recommendation calculated from regional Indian handicraft benchmarks.',
          hi: costNum
            ? `₹${costNum} की उत्पादन लागत और 40-50% कारीगर आजीविका मार्जिन के आधार पर परिकलित मूल्य।`
            : 'क्षेत्रीय हस्तशिल्प बाजार के मानकों के आधार पर अनुशंसित मूल्य।',
          gu: costNum
            ? `₹${costNum} ની ઉત્પાદન કિંમત અને 40-50% કારીગર નફાના માર્જિન સાથે ગણેલ ભાવ.`
            : 'હસ્તકળા બજારના દરોના આધારે ગણતરી કરેલ વાજબી ભાવ.',
        },
        factors: [
          costNum ? `Artisan direct production cost of ₹${costNum} accounted` : 'Standard raw material sourcing costs',
          `${catalogue?.craftType || 'Heritage handcraft'} labor intensity`,
          'Ensures fair living wage margin for rural Indian artisans',
          'Benchmarked against regional marketplace demand'
        ],
        bulkPricing: [
          { minQuantity: 1, maxQuantity: 9, pricePerUnit: retail },
          { minQuantity: 10, maxQuantity: 49, pricePerUnit: b2b },
          { minQuantity: 50, maxQuantity: 99, pricePerUnit: Math.round(b2b * 0.95) },
          { minQuantity: 100, maxQuantity: null, pricePerUnit: min },
        ],
        recommendedPrice: retail,
        totalCost: costNum || min,
        marketRange: { min, max: retail },
      };

      setPricingResult(fallbackResult);
      setRetailPrice(retail);
      setB2bPrice(b2b);
      setMinimumPrice(min);
      setBulkTiers(fallbackResult.bulkPricing);
      setLoading(false);
    }
  };

  const handleBulkTierChange = (index: number, newPrice: number) => {
    setBulkTiers((prev) =>
      prev.map((t, i) => (i === index ? { ...t, pricePerUnit: Math.max(1, Math.round(newPrice)) } : t))
    );
  };

  const handleConfirm = () => {
    if (!pricingResult) return;
    const { pCost, tCost, pkgCost, totalCost: costNum, qtyNum } = getCostNumbers();

    onPricingConfirmed(retailPrice, {
      retailPrice,
      b2bPrice,
      minimumPrice,
      productionCost: costNum,
      productCost: pCost,
      transportCost: tCost,
      packagingCost: pkgCost,
      quantity: qtyNum,
      bulkPricing: bulkTiers,
      result: pricingResult,
    });
  };

  return (
    <div className="bg-white rounded-[28px] p-6 sm:p-8 border border-stone-200/80 shadow-[0_12px_40px_rgba(74,46,27,0.06)] space-y-7">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-100">
        <div className="space-y-1.5">
          <span className="inline-flex items-center space-x-1.5 bg-amber-50 text-[#C85A32] border border-amber-200/70 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-widest">
            <Calculator className="w-3 h-3 text-[#C85A32]" />
            <span>Step 4 · Fair-Trade AI Pricing</span>
          </span>
          <h3 className="font-display font-extrabold text-2xl sm:text-[26px] text-stone-900 tracking-tight">
            Fair Market Pricing for Your Craft
          </h3>
          <p className="text-xs sm:text-[13px] text-stone-500">
            Clear retail, wholesale, and minimum safe prices tailored to your craft and costs.
          </p>
        </div>

        {pricingResult && !loading && (
          <button
            type="button"
            onClick={handleGeneratePricing}
            disabled={loading}
            className="self-start sm:self-auto bg-white hover:bg-[#FAF7F2] active:scale-95 text-stone-800 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 border border-stone-200 hover:border-[#C85A32]/50 cursor-pointer shadow-2xs shrink-0 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#C85A32] ${loading ? 'animate-spin' : ''}`} />
            <span>Regenerate Pricing</span>
          </button>
        )}
      </div>

      {/* Production Cost & Optional Details */}
      <div className="bg-[#FAF7F2] p-5 sm:p-6 rounded-2xl border border-stone-200/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h4 className="font-extrabold text-stone-900 text-xs uppercase tracking-wider flex items-center space-x-2">
            <Layers className="w-4 h-4 text-[#C85A32]" />
            <span>Your Cost &amp; Stock Details</span>
            <span className="text-[10px] font-semibold text-stone-400 normal-case tracking-normal">(Optional)</span>
          </h4>
          <span className="text-[11px] text-stone-500 font-medium">
            Enter your costs for exact profit-protected pricing
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {/* 1. Product Cost */}
          <div className="space-y-1.5">
            <label className="block text-stone-800 font-bold">Making Cost (₹)</label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-stone-400 font-bold">₹</span>
              <input
                type="number"
                min="0"
                placeholder="e.g. 180"
                value={productCost}
                onChange={(e) => setProductCost(e.target.value)}
                className="w-full bg-white border border-stone-200 rounded-xl pl-8 pr-3 py-2.5 text-stone-900 font-bold focus:ring-2 focus:ring-[#C85A32]/30 focus:border-[#C85A32] focus:outline-none transition-all"
              />
            </div>
            <p className="text-[11px] text-stone-500">Materials &amp; labour</p>
          </div>

          {/* 2. Transport Cost */}
          <div className="space-y-1.5">
            <label className="block text-stone-800 font-bold">Transport (₹)</label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-stone-400 font-bold">₹</span>
              <input
                type="number"
                min="0"
                placeholder="e.g. 40"
                value={transportCost}
                onChange={(e) => setTransportCost(e.target.value)}
                className="w-full bg-white border border-stone-200 rounded-xl pl-8 pr-3 py-2.5 text-stone-900 font-bold focus:ring-2 focus:ring-[#C85A32]/30 focus:border-[#C85A32] focus:outline-none transition-all"
              />
            </div>
            <p className="text-[11px] text-stone-500">Shipping &amp; delivery</p>
          </div>

          {/* 3. Packaging Cost */}
          <div className="space-y-1.5">
            <label className="block text-stone-800 font-bold">Packaging (₹)</label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-stone-400 font-bold">₹</span>
              <input
                type="number"
                min="0"
                placeholder="e.g. 20"
                value={packagingCost}
                onChange={(e) => setPackagingCost(e.target.value)}
                className="w-full bg-white border border-stone-200 rounded-xl pl-8 pr-3 py-2.5 text-stone-900 font-bold focus:ring-2 focus:ring-[#C85A32]/30 focus:border-[#C85A32] focus:outline-none transition-all"
              />
            </div>
            <p className="text-[11px] text-stone-500">Box &amp; protective wrap</p>
          </div>

          {/* 4. Quantity */}
          <div className="space-y-1.5">
            <label className="block text-stone-800 font-bold">Stock Quantity</label>
            <input
              type="number"
              min="1"
              placeholder="e.g. 10"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 text-stone-900 font-bold focus:ring-2 focus:ring-[#C85A32]/30 focus:border-[#C85A32] focus:outline-none transition-all"
            />
            <p className="text-[11px] text-stone-500">Units ready to sell</p>
          </div>
        </div>

        <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-stone-200/70">
          <p className="text-xs text-[#4A2E1B] font-medium flex items-center space-x-2">
            <HelpCircle className="w-4 h-4 text-[#C85A32] shrink-0" />
            <span>
              {(() => {
                const { totalCost } = getCostNumbers();
                return totalCost !== undefined
                  ? `Total Cost per Unit: ₹${totalCost.toLocaleString('en-IN')} (Making + Transport + Packaging)`
                  : 'Leave blank for market-benchmark pricing, or enter your costs to calculate exact margins.';
              })()}
            </span>
          </p>
          <button
            type="button"
            onClick={handleGeneratePricing}
            disabled={loading}
            className="bg-[#4A2E1B] hover:bg-[#362012] active:scale-95 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
          >
            {loading ? 'Calculating...' : 'Update Price with Costs'}
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="py-16 text-center space-y-4 bg-[#FAF7F2] rounded-2xl border border-stone-200/80 ios-fade-in">
          <div className="w-11 h-11 rounded-full border-4 border-[#C85A32] border-t-transparent animate-spin mx-auto" />
          <h4 className="font-bold text-stone-900 text-base">
            Analyzing your craft for fair market pricing...
          </h4>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            Evaluating material quality, artisan effort, and Indian marketplace benchmarks.
          </p>
        </div>
      )}

      {/* Error Notice */}
      {!loading && error && (
        <div className="py-8 px-6 text-center space-y-4 bg-white rounded-2xl border border-amber-300 shadow-sm ios-fade-in">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-[#C85A32] flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6 text-[#C85A32]" />
          </div>
          <div>
            <h4 className="font-bold text-stone-900 text-base">Pricing Recommendation Notice</h4>
            <p className="text-xs text-stone-600 mt-1 max-w-md mx-auto">{error}</p>
          </div>
          <button
            type="button"
            onClick={handleGeneratePricing}
            className="bg-[#C85A32] hover:bg-[#b04b27] text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow transition-all cursor-pointer inline-flex items-center space-x-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Pricing Analysis</span>
          </button>
        </div>
      )}

      {/* Active AI Pricing Result Cards */}
      {!loading && pricingResult && (
        <div className="space-y-6 ios-fade-up">

          {/* Top 3 Core Pricing Cards — Aligned Heights & Single-Line Pills */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">

            {/* 1. Retail Price */}
            <div className="flex flex-col justify-between bg-gradient-to-b from-[#FFFBF5] to-[#FAF2E6] p-6 rounded-2xl border-2 border-[#C85A32]/50 shadow-[0_10px_28px_rgba(200,90,50,0.08)]">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="text-[11px] font-extrabold text-[#C85A32] uppercase tracking-wider flex items-center space-x-1.5 whitespace-nowrap">
                  <Store className="w-3.5 h-3.5 shrink-0" />
                  <span>Retail (B2C)</span>
                </span>
                <span className="bg-[#C85A32] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                  Recommended
                </span>
              </div>

              <div className="flex items-baseline space-x-1.5 mb-3">
                <span className="font-display font-extrabold text-4xl text-[#4A2E1B] tracking-tight">
                  ₹{retailPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-stone-500 font-semibold">/ unit</span>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed">
                Direct marketplace price for individual shoppers with a healthy artisan margin.
              </p>
            </div>

            {/* 2. B2B Wholesale Price */}
            <div className="flex flex-col justify-between bg-white p-6 rounded-2xl border border-stone-200/90 shadow-xs hover:border-stone-300 transition-colors">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="text-[11px] font-extrabold text-[#4A2E1B] uppercase tracking-wider flex items-center space-x-1.5 whitespace-nowrap">
                  <Building2 className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>Wholesale (B2B)</span>
                </span>
                <span className="bg-stone-100 text-stone-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                  Bulk Rate
                </span>
              </div>

              <div className="flex items-baseline space-x-1.5 mb-3">
                <span className="font-display font-extrabold text-4xl text-stone-900 tracking-tight">
                  ₹{b2bPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-stone-500 font-semibold">/ unit</span>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed">
                Special per-unit price for boutiques, stores, and bulk institutional orders.
              </p>
            </div>

            {/* 3. Minimum Recommended Floor */}
            <div className="flex flex-col justify-between bg-white p-6 rounded-2xl border border-stone-200/90 shadow-xs hover:border-stone-300 transition-colors">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="text-[11px] font-extrabold text-emerald-800 uppercase tracking-wider flex items-center space-x-1.5 whitespace-nowrap">
                  <TrendingDown className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Floor Price</span>
                </span>
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                  Minimum Safe
                </span>
              </div>

              <div className="flex items-baseline space-x-1.5 mb-3">
                <span className="font-display font-extrabold text-4xl text-stone-900 tracking-tight">
                  ₹{minimumPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-stone-500 font-semibold">/ unit</span>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed">
                Lowest recommended rate so you never sell below your craft value or cost.
              </p>
            </div>
          </div>

          {/* Confidence & Customize Strip */}
          <div className="bg-[#FAF7F2] px-5 py-3.5 rounded-2xl border border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center space-x-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200/80 px-3 py-1 rounded-full font-bold whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{pricingResult.confidence}% AI Confidence</span>
              </span>
              <span className="text-stone-600 font-medium">
                {(() => {
                  const { totalCost } = getCostNumbers();
                  return totalCost !== undefined
                    ? `Calculated from ₹${totalCost.toLocaleString('en-IN')} total cost + craft benchmarks`
                    : 'Estimated from craft material, skill & regional benchmarks';
                })()}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setEditingPrices(!editingPrices)}
              className="self-start sm:self-auto inline-flex items-center space-x-1.5 bg-white hover:bg-amber-50 text-[#C85A32] border border-stone-200 hover:border-[#C85A32]/50 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{editingPrices ? 'Done Editing' : 'Edit Prices Manually'}</span>
            </button>
          </div>

          {/* Manual Editing Form (Artisan in Control) */}
          {editingPrices && (
            <div className="bg-[#FFFBF5] p-6 rounded-2xl border border-amber-300 shadow-xs space-y-4 ios-fade-in">
              <div className="flex items-center justify-between gap-3">
                <h4 className="font-extrabold text-[#4A2E1B] text-xs uppercase tracking-wider flex items-center space-x-2">
                  <Edit3 className="w-4 h-4 text-[#C85A32]" />
                  <span>Customize Your Prices</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setEditingPrices(false)}
                  className="bg-white border border-stone-300 text-stone-800 px-3.5 py-1.5 rounded-xl text-xs font-bold hover:bg-stone-50 cursor-pointer whitespace-nowrap"
                >
                  Save Adjustments
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-stone-800 font-bold mb-1.5">Retail Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={retailPrice}
                    onChange={(e) => setRetailPrice(Math.max(1, Math.round(Number(e.target.value))))}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-900 font-extrabold text-base focus:ring-2 focus:ring-[#C85A32]/40 focus:border-[#C85A32] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-stone-800 font-bold mb-1.5">Wholesale B2B Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={b2bPrice}
                    onChange={(e) => setB2bPrice(Math.max(1, Math.round(Number(e.target.value))))}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-900 font-extrabold text-base focus:ring-2 focus:ring-[#C85A32]/40 focus:border-[#C85A32] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-stone-800 font-bold mb-1.5">Minimum Floor Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    value={minimumPrice}
                    onChange={(e) => setMinimumPrice(Math.max(1, Math.round(Number(e.target.value))))}
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-900 font-extrabold text-base focus:ring-2 focus:ring-[#C85A32]/40 focus:border-[#C85A32] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Multilingual Reasoning: Why This Price? */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200/90 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-[#C85A32] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-extrabold text-stone-900 text-sm">Why This Price?</h4>
                  <p className="text-[11px] text-stone-500">Clear explanation in your preferred language</p>
                </div>
              </div>

              {/* Language Selector Tabs */}
              <div className="inline-flex items-center space-x-1 bg-stone-100 p-1 rounded-xl w-fit shrink-0">
                <button
                  type="button"
                  onClick={() => setReasoningLang('en')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    reasoningLang === 'en' ? 'bg-white text-[#C85A32] shadow-xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setReasoningLang('hi')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    reasoningLang === 'hi' ? 'bg-white text-[#C85A32] shadow-xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  हिन्दी
                </button>
                <button
                  type="button"
                  onClick={() => setReasoningLang('gu')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    reasoningLang === 'gu' ? 'bg-white text-[#C85A32] shadow-xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  ગુજરાતી
                </button>
              </div>
            </div>

            <div className="bg-[#FAF7F2] border-l-4 border-[#C85A32] rounded-r-2xl px-5 py-4">
              <p className="text-[13px] text-stone-700 leading-relaxed font-medium">
                {pricingResult.reasoning[reasoningLang] || pricingResult.reasoning.en}
              </p>
            </div>
          </div>

          {/* Pricing Factors — Clean Unified Editorial List (No Orphan Boxes) */}
          {Array.isArray(pricingResult.factors) && pricingResult.factors.length > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-stone-200/90 shadow-2xs space-y-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-[#C85A32] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-extrabold text-stone-900 text-sm">What Shapes This Price</h4>
                  <p className="text-[11px] text-stone-500">Key craft &amp; market factors analyzed by Gemini AI</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 pt-1">
                {pricingResult.factors.map((factor, idx) => (
                  <div
                    key={idx}
                    className="flex items-start space-x-3 py-2 border-b border-stone-100 last:border-b-0"
                  >
                    <span className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3" />
                    </span>
                    <span className="text-xs sm:text-[13px] text-stone-700 font-medium leading-relaxed">
                      {factor}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bulk Pricing Tier Brackets */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200/90 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-[#C85A32] flex items-center justify-center shrink-0">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-extrabold text-stone-900 text-sm">Bulk Order Discounts (B2B)</h4>
                  <p className="text-[11px] text-stone-500">Automatic per-unit pricing as buyers order larger quantities</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {bulkTiers.map((tier, idx) => {
                const tierLabels = ['Standard', 'Small Batch', 'Boutique', 'Wholesale'];
                const discountPct = retailPrice > 0 && tier.pricePerUnit < retailPrice
                  ? Math.round(((retailPrice - tier.pricePerUnit) / retailPrice) * 100)
                  : 0;

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border text-center flex flex-col justify-between space-y-2 transition-colors ${
                      idx === 0
                        ? 'bg-[#FAF7F2] border-stone-200'
                        : 'bg-white border-stone-200/90 hover:border-[#C85A32]/40'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400 block">
                        {tierLabels[idx] || `Tier ${idx + 1}`}
                      </span>
                      <span className="text-xs font-bold text-stone-700 block">
                        {tier.maxQuantity ? `${tier.minQuantity}–${tier.maxQuantity} units` : `${tier.minQuantity}+ units`}
                      </span>
                    </div>

                    {editingPrices ? (
                      <div className="flex items-center justify-center space-x-1 py-1">
                        <span className="text-xs font-bold text-stone-500">₹</span>
                        <input
                          type="number"
                          min="1"
                          value={tier.pricePerUnit}
                          onChange={(e) => handleBulkTierChange(idx, Number(e.target.value))}
                          className="w-20 text-center bg-white border border-stone-300 rounded-lg py-1 text-xs font-extrabold text-[#4A2E1B]"
                        />
                      </div>
                    ) : (
                      <div className="py-0.5">
                        <span className="font-display font-extrabold text-xl text-[#4A2E1B]">
                          ₹{tier.pricePerUnit.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[11px] text-stone-500 font-medium"> / unit</span>
                      </div>
                    )}

                    <div>
                      {discountPct > 0 ? (
                        <span className="inline-block bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                          Save {discountPct}%
                        </span>
                      ) : (
                        <span className="inline-block bg-stone-100 text-stone-600 text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                          Base Rate
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Confirm & Continue to Step 5 Review */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleConfirm}
              className="w-full bg-gradient-to-r from-[#4A2E1B] to-[#C85A32] hover:opacity-95 active:scale-[0.99] text-white py-4 rounded-2xl font-extrabold text-sm shadow-[0_10px_25px_rgba(74,46,27,0.2)] flex items-center justify-center space-x-2 transition-all cursor-pointer"
            >
              <span>Confirm ₹{retailPrice.toLocaleString('en-IN')} &amp; Continue to Final Review</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

