import React, { useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const ImprovedPortfolioComparison = ({ darkMode }) => {
    const [monthlyInvestment, setMonthlyInvestment] = useState(10000);
    const [years, setYears] = useState(10);
    const inflationRate = 3.0; // สมมติเงินเฟ้อ 3% ต่อปี

    // Custom portfolio allocation
    const [customPortfolio, setCustomPortfolio] = useState({
        spy: 0,
        vti: 50,
        qqq: 25,
        google: 15,
        schd: 10,
        gold: 0,
        novo: 0,
        thaiBond: 0,
        usBond: 0,
        usBond: 0,
        ko: 0,
        aapl: 0,
        meta: 0
    });

    // ผลตอบแทนเฉลี่ยต่อปี
    const returns = {
        spy: 14.5,
        vti: 14.3,
        qqq: 19.35,
        google: 23.23,
        schd: 12.0,
        gold: 10.9,
        novo: 7.24,
        thaiBond: 2.5,
        usBond: 3.5,
        usBond: 3.5,
        ko: 9.5,
        aapl: 22.0,
        meta: 24.5
    };

    // Dividend yield
    const dividends = {
        spy: 1.3,
        vti: 1.4,
        qqq: 0.6,
        google: 0,
        schd: 3.8,
        gold: 0,
        novo: 1.5,
        thaiBond: 2.0,
        usBond: 3.0,
        usBond: 3.0,
        ko: 3.1,
        aapl: 0.5,
        meta: 0.4
    };

    // ความผันผวน
    const volatility = {
        spy: 15,
        vti: 15,
        qqq: 20,
        google: 25,
        schd: 12,
        gold: 16,
        novo: 28,
        thaiBond: 5,
        usBond: 6,
        usBond: 6,
        ko: 14,
        aapl: 26,
        meta: 32
    };

    // พอร์ตโฟลิโอตัวอย่าง
    const presetPortfolios = {
        'พอร์ตเดิม': {
            spy: 60, vti: 0, qqq: 0, google: 30, schd: 0, gold: 0, novo: 10, thaiBond: 0, usBond: 0, ko: 0, aapl: 0, meta: 0
        },
        'Growth + Stability': {
            spy: 0, vti: 50, qqq: 25, google: 15, schd: 10, gold: 0, novo: 0, thaiBond: 0, usBond: 0, ko: 0, aapl: 0, meta: 0
        },
        'Tax Efficient (คนไทย)': {
            spy: 0, vti: 50, qqq: 30, google: 10, schd: 0, gold: 10, novo: 0, thaiBond: 0, usBond: 0, ko: 0, aapl: 0, meta: 0
        },
        'Tech-Heavy': {
            spy: 0, vti: 40, qqq: 35, google: 15, schd: 0, gold: 10, novo: 0, thaiBond: 0, usBond: 0, ko: 0, aapl: 0, meta: 0
        },
        'Balanced & Income': {
            spy: 0, vti: 50, qqq: 20, google: 10, schd: 15, gold: 5, novo: 0, thaiBond: 0, usBond: 0, ko: 0, aapl: 0, meta: 0
        },
        'Conservative': {
            spy: 0, vti: 60, qqq: 10, google: 10, schd: 15, gold: 5, novo: 0, thaiBond: 0, usBond: 0, ko: 0, aapl: 0, meta: 0
        }
    };

    // Update custom portfolio
    const updateAllocation = (asset, value) => {
        setCustomPortfolio(prev => ({
            ...prev,
            [asset]: Math.max(0, Math.min(100, Number(value)))
        }));
    };

    // Load preset portfolio
    const loadPreset = (presetName) => {
        setCustomPortfolio(presetPortfolios[presetName]);
    };

    // Calculate total allocation
    const totalAllocation = Object.values(customPortfolio).reduce((sum, val) => sum + val, 0);
    const isValidAllocation = totalAllocation === 100;

    // คำนวณผลตอบแทนรวมของพอร์ต
    const calculatePortfolioMetrics = (portfolio) => {
        let totalReturn = 0;
        let totalDividend = 0;
        let totalVolatility = 0;

        Object.keys(portfolio).forEach(asset => {
            const weight = portfolio[asset] / 100;
            totalReturn += weight * returns[asset];
            totalDividend += weight * dividends[asset];
            totalVolatility += Math.pow(weight * volatility[asset], 2);
        });

        totalVolatility = Math.sqrt(totalVolatility);
        const sharpeRatio = totalReturn / totalVolatility;

        return {
            return: totalReturn,
            dividend: totalDividend,
            volatility: totalVolatility,
            sharpe: sharpeRatio
        };
    };

    // คำนวณมูลค่าสุดท้าย
    const calculateFinalValue = (portfolioReturn, yrs) => {
        const months = yrs * 12;
        const monthlyReturn = portfolioReturn / 12 / 100;

        let total = 0;
        for (let month = 1; month <= months; month++) {
            total = total * (1 + monthlyReturn);
            total += monthlyInvestment;
        }
        return total;
    };

    // Calculate tax impact for Thai investors
    // Calculate tax impact for Thai investors
    const calculateAfterTaxReturn = (portfolio) => {
        let taxAdjustedReturn = 0;

        Object.keys(portfolio).forEach(asset => {
            const weight = portfolio[asset] / 100;
            const assetReturn = returns[asset];
            const assetDividend = dividends[asset];

            // Assume capital gains portion
            const capitalGains = assetReturn - assetDividend;

            // Define tax rate based on asset type
            let taxRate = 0.30; // Default US Withholding Tax (30%)

            if (asset === 'thaiBond') {
                taxRate = 0.15; // Thai Withholding Tax on Interest (15%)
            } else if (asset === 'gold') {
                taxRate = 0; // Gold usually no dividend/tax equivalent if held longer
            }

            // Dividend/Interest taxed
            const afterTaxDividend = assetDividend * (1 - taxRate);

            // Total after-tax return
            taxAdjustedReturn += weight * (capitalGains + afterTaxDividend);
        });

        return taxAdjustedReturn;
    };

    // สร้างข้อมูลเปรียบเทียบพอร์ต
    const generateComparisonData = () => {
        const portfoliosToCompare = {
            ...presetPortfolios,
            'Custom (คุณ)': customPortfolio,
            'Cash (เก็บออม)': { spy: 0, vti: 0, qqq: 0, google: 0, schd: 0, gold: 0, novo: 0, thaiBond: 0, usBond: 0, ko: 0, aapl: 0, meta: 0 }
        };

        return Object.keys(portfoliosToCompare).map(name => {
            const portfolio = portfoliosToCompare[name];
            const metrics = calculatePortfolioMetrics(portfolio);
            const afterTaxReturn = calculateAfterTaxReturn(portfolio);
            const finalValue = calculateFinalValue(metrics.return, years);
            const afterTaxFinalValue = calculateFinalValue(afterTaxReturn, years);
            const totalInvested = monthlyInvestment * years * 12;
            const gain = finalValue - totalInvested;
            const afterTaxGain = afterTaxFinalValue - totalInvested;

            return {
                name: name,
                มูลค่าสุดท้าย: Math.round(finalValue),
                'มูลค่า (หลังภาษี)': Math.round(afterTaxFinalValue),
                กำไร: Math.round(gain),
                'กำไร (หลังภาษี)': Math.round(afterTaxGain),
                ผลตอบแทน: metrics.return.toFixed(2),
                'ผลตอบแทน (หลังภาษี)': afterTaxReturn.toFixed(2),
                เงินปันผล: metrics.dividend.toFixed(2),
                ความผันผวน: metrics.volatility.toFixed(1),
                'Sharpe Ratio': metrics.sharpe.toFixed(2),
                ...portfolio
            };
        });
    };

    // สร้างข้อมูลการเติบโตตามเวลา
    const generateTimelineData = () => {
        const months = years * 12;
        const data = [];

        const portfoliosToTrack = {
            'พอร์ตเดิม': presetPortfolios['พอร์ตเดิม'],
            'Tax Efficient': presetPortfolios['Tax Efficient (คนไทย)'],
            'Custom': customPortfolio
        };

        const totals = {};
        const afterTaxTotals = {};

        Object.keys(portfoliosToTrack).forEach(name => {
            totals[name] = 0;
            afterTaxTotals[name] = 0;
        });

        for (let month = 0; month <= months; month += 3) {
            const dataPoint = {
                month: month,
                year: (month / 12).toFixed(1),
                Cash: month * monthlyInvestment
            };

            Object.keys(portfoliosToTrack).forEach(name => {
                const portfolio = portfoliosToTrack[name];
                const metrics = calculatePortfolioMetrics(portfolio);
                const afterTaxReturn = calculateAfterTaxReturn(portfolio);
                const monthlyReturn = metrics.return / 12 / 100;
                const afterTaxMonthlyReturn = afterTaxReturn / 12 / 100;

                if (month > 0) {
                    for (let i = 0; i < 3; i++) {
                        totals[name] = totals[name] * (1 + monthlyReturn);
                        totals[name] += monthlyInvestment;

                        afterTaxTotals[name] = afterTaxTotals[name] * (1 + afterTaxMonthlyReturn);
                        afterTaxTotals[name] += monthlyInvestment;
                    }
                }

                dataPoint[name] = Math.round(totals[name]);
                dataPoint[name + ' (หลังภาษี)'] = Math.round(afterTaxTotals[name]);

                if (name === 'Custom') {
                    const discountFactor = 1 / Math.pow(1 + inflationRate / 100, month / 12);
                    dataPoint['Custom PV'] = Math.round(afterTaxTotals[name] * discountFactor);
                }
            });

            const discountFactor = 1 / Math.pow(1 + inflationRate / 100, month / 12);
            dataPoint['Cash PV'] = Math.round(dataPoint['Cash'] * discountFactor);

            data.push(dataPoint);
        }

        return data;
    };

    const comparisonData = generateComparisonData();
    const timelineData = generateTimelineData();
    const customMetrics = calculatePortfolioMetrics(customPortfolio);
    const customAfterTaxReturn = calculateAfterTaxReturn(customPortfolio);

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('th-TH', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(value);
    };

    const getAssetColor = (asset) => {
        const colors = {
            spy: '#3B82F6',
            vti: '#06B6D4',
            qqq: '#8B5CF6',
            google: '#EC4899',
            schd: '#10B981',
            gold: '#F59E0B',
            novo: '#EF4444',
            thaiBond: '#84CC16',
            usBond: '#64748B',
            ko: '#F40009',
            aapl: '#A2AAAD',
            meta: '#0668E1'
        };
        return colors[asset] || '#6B7280';
    };

    const assetNames = {
        spy: 'SPY',
        vti: 'VTI',
        qqq: 'QQQ',
        google: 'Google',
        schd: 'SCHD',
        gold: 'Gold',
        novo: 'Novo',
        thaiBond: 'Thai Bond',
        usBond: 'US Bond',
        ko: 'Coca Cola',
        aapl: 'Apple',
        meta: 'Meta'
    };

    return (
        <div className="w-full max-w-7xl mx-auto p-6 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
            <h1 className="text-4xl font-bold mb-2 text-gray-800 dark:text-white transition-colors">
                สร้างพอร์ตโฟลิโอของคุณเอง
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mb-6 transition-colors">
                ปรับสัดส่วนการลงทุนได้ตามต้องการ พร้อมเปรียบเทียบกับพอร์ตแนะนำ (รวมคำนวณภาษีสำหรับคนไทย)
            </p>

            {/* ตั้งค่าพื้นฐาน */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 transition-colors duration-300">
                <h2 className="text-lg font-bold mb-4 text-gray-800 dark:text-white transition-colors">ตั้งค่าพื้นฐาน</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors">
                            ลงทุนต่อเดือน (บาท)
                        </label>
                        <input
                            type="number"
                            value={monthlyInvestment}
                            onChange={(e) => setMonthlyInvestment(Number(e.target.value))}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-colors"
                            min="1000"
                            step="1000"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors">
                            ระยะเวลา (ปี)
                        </label>
                        <input
                            type="number"
                            value={years}
                            onChange={(e) => setYears(Number(e.target.value))}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-colors"
                            min="1"
                            max="30"
                        />
                    </div>
                </div>
            </div>

            {/* สร้างพอร์ตเอง */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 transition-colors duration-300">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-gray-800 dark:text-white transition-colors">สร้างพอร์ตของคุณ</h2>
                    <div className={`px-4 py-2 rounded-lg font-bold ${isValidAllocation ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                        รวม: {totalAllocation}%
                    </div>
                </div>

                {/* Preset buttons */}
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 transition-colors">
                        หรือเลือกพอร์ตสำเร็จ:
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {Object.keys(presetPortfolios).map(preset => (
                            <button
                                key={preset}
                                onClick={() => loadPreset(preset)}
                                className="px-3 py-1 text-sm bg-blue-100 hover:bg-blue-200 text-blue-700 dark:bg-blue-900/40 dark:hover:bg-blue-900/60 dark:text-blue-300 rounded-lg transition"
                            >
                                {preset}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Allocation sliders */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.keys(customPortfolio).map(asset => (
                        <div key={asset}>
                            <div className="flex justify-between items-center mb-1">
                                <label className="text-sm font-medium" style={{ color: getAssetColor(asset) }}>
                                    {assetNames[asset]} ({returns[asset]}% return, {dividends[asset]}% div)
                                </label>
                                <span className="text-sm font-bold text-gray-900 dark:text-gray-100 transition-colors">{customPortfolio[asset]}%</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                step="5"
                                value={customPortfolio[asset]}
                                onChange={(e) => updateAllocation(asset, e.target.value)}
                                className="w-full h-2 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:hover:scale-110 [&::-webkit-slider-thumb]:transition-transform"
                                style={{
                                    background: `linear-gradient(to right, ${getAssetColor(asset)} ${customPortfolio[asset]}%, ${darkMode ? '#374151' : '#e5e7eb'} ${customPortfolio[asset]}%)`
                                }}
                            />
                            <input
                                type="number"
                                min="0"
                                max="100"
                                value={customPortfolio[asset]}
                                onChange={(e) => updateAllocation(asset, e.target.value)}
                                className="w-full mt-1 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                            />
                        </div>
                    ))}
                </div>

                {!isValidAllocation && (
                    <div className="mt-4 bg-amber-50 border border-amber-300 text-amber-700 dark:bg-amber-900/30 dark:border-amber-600 dark:text-amber-200 px-4 py-3 rounded-lg transition-colors">
                        ต้องปรับให้รวมเท่ากับ 100% (ปัจจุบัน: {totalAllocation}%)
                    </div>
                )}
            </div>

            {/* ผลลัพธ์พอร์ต Custom */}
            {isValidAllocation && (
                <div className="bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/40 dark:to-pink-900/40 rounded-xl shadow-lg p-6 mb-6 border-2 border-purple-300 dark:border-purple-600 transition-colors">
                    <h2 className="text-xl font-bold mb-4 text-purple-900 dark:text-purple-200 transition-colors">ผลลัพธ์พอร์ตของคุณ</h2>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 transition-colors">
                            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">มูลค่าสุดท้าย</div>
                            <div className="text-lg font-bold text-purple-700 dark:text-purple-400">
                                {formatCurrency(calculateFinalValue(customMetrics.return, years))} บาท
                            </div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 transition-colors">
                            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">หลังหักภาษี</div>
                            <div className="text-lg font-bold text-green-700 dark:text-green-400">
                                {formatCurrency(calculateFinalValue(customAfterTaxReturn, years))} บาท
                            </div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 transition-colors">
                            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">ผลตอบแทน/ปี</div>
                            <div className="text-lg font-bold text-blue-700 dark:text-blue-400">
                                {customMetrics.return.toFixed(2)}%
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-500">
                                ({customAfterTaxReturn.toFixed(2)}% หลังภาษี)
                            </div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 transition-colors">
                            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">เงินปันผล</div>
                            <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                                {customMetrics.dividend.toFixed(2)}%
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 transition-colors">
                        <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">ภาษีที่ต้องจ่าย (ประมาณการ):</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                            เงินปันผลถูกหักภาษี ~35% สำหรับคนไทย (30% Withholding + 5% ไทย)
                        </div>
                        <div className="text-sm text-red-600 dark:text-red-400 font-semibold mt-1">
                            ภาษีต่อปี: ~{(customMetrics.dividend * 0.35 * calculateFinalValue(customMetrics.return, years) / 100).toFixed(0)} บาท
                        </div>
                    </div>
                </div>
            )}

            {/* กราฟเส้นการเติบโต */}
            {isValidAllocation && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 transition-colors duration-300">
                    <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">การเติบโตของพอร์ตตามเวลา</h2>
                    <ResponsiveContainer width="100%" height={400}>
                        <LineChart data={timelineData}>
                            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
                            <XAxis
                                dataKey="year"
                                label={{ value: 'ปี', position: 'insideBottom', offset: -5, fill: darkMode ? '#9ca3af' : '#6b7280' }}
                                tick={{ fill: darkMode ? '#9ca3af' : '#6b7280' }}
                            />
                            <YAxis
                                tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`}
                                tick={{ fill: darkMode ? '#9ca3af' : '#6b7280' }}
                            />
                            <Tooltip
                                formatter={(v) => `${formatCurrency(v)} บาท`}
                                contentStyle={{
                                    backgroundColor: darkMode ? '#1f2937' : '#ffffff',
                                    borderColor: darkMode ? '#374151' : '#e5e7eb',
                                    color: darkMode ? '#f3f4f6' : '#111827'
                                }}
                            />
                            <Legend wrapperStyle={{ color: darkMode ? '#d1d5db' : '#374151' }} />
                            <Line type="monotone" dataKey="พอร์ตเดิม" stroke="#94A3B8" strokeWidth={2} strokeDasharray="5 5" name="พอร์ตเดิม" />
                            <Line type="monotone" dataKey="Tax Efficient" stroke="#10B981" strokeWidth={2.5} name="Tax Efficient (แนะนำ)" />
                            <Line type="monotone" dataKey="Custom" stroke="#8B5CF6" strokeWidth={3} name="พอร์ตของคุณ" />
                            <Line type="monotone" dataKey="Custom (หลังภาษี)" stroke="#EC4899" strokeWidth={2} strokeDasharray="3 3" name="พอร์ตคุณ (หลังภาษี)" />
                            <Line type="monotone" dataKey="Custom PV" stroke="#F59E0B" strokeWidth={1} strokeDasharray="3 3" dot={false} name="พอร์ตคุณ (Real Value)" />
                            <Line type="monotone" dataKey="Cash" stroke="#6B7280" strokeWidth={2} strokeDasharray="5 5" name="เงินสด (เก็บออม)" />
                            <Line type="monotone" dataKey="Cash PV" stroke="#9CA3AF" strokeWidth={1} strokeDasharray="2 2" dot={false} name="เงินสด (Real Value)" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* ตารางเปรียบเทียบ */}
            {isValidAllocation && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6 overflow-x-auto transition-colors duration-300">
                    <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">ตารางเปรียบเทียบ</h2>
                    <table className="w-full text-sm text-gray-900 dark:text-gray-100">
                        <thead className="bg-gray-100 dark:bg-gray-700">
                            <tr>
                                <th className="p-3 text-left">พอร์ต</th>
                                <th className="p-3 text-right">มูลค่าสุดท้าย</th>
                                <th className="p-3 text-right">หลังภาษี</th>
                                <th className="p-3 text-right">กำไร</th>
                                <th className="p-3 text-center">Return</th>
                                <th className="p-3 text-center">Return (หลังภาษี)</th>
                                <th className="p-3 text-center">Dividend</th>
                                <th className="p-3 text-center">Volatility</th>
                            </tr>
                        </thead>
                        <tbody>
                            {comparisonData.map((row, idx) => {
                                const isCustom = row.name === 'Custom (คุณ)';
                                const isTaxEfficient = row.name === 'Tax Efficient (คนไทย)';

                                return (
                                    <tr key={idx} className={`${isCustom ? 'bg-purple-50 dark:bg-purple-900/30 font-semibold border-2 border-purple-300 dark:border-purple-600' :
                                        isTaxEfficient ? 'bg-green-50 dark:bg-green-900/20' :
                                            'hover:bg-gray-50 dark:hover:bg-gray-700'
                                        } transition-colors`}>
                                        <td className="p-3 border-t dark:border-gray-700">{row.name}</td>
                                        <td className="p-3 border-t dark:border-gray-700 text-right">{formatCurrency(row.มูลค่าสุดท้าย)}</td>
                                        <td className="p-3 border-t dark:border-gray-700 text-right text-green-600 dark:text-green-400">{formatCurrency(row['มูลค่า (หลังภาษี)'])}</td>
                                        <td className="p-3 border-t dark:border-gray-700 text-right text-blue-600 dark:text-blue-400">+{formatCurrency(row['กำไร (หลังภาษี)'])}</td>
                                        <td className="p-3 border-t dark:border-gray-700 text-center">{row.ผลตอบแทน}%</td>
                                        <td className="p-3 border-t dark:border-gray-700 text-center font-semibold">{row['ผลตอบแทน (หลังภาษี)']}%</td>
                                        <td className="p-3 border-t dark:border-gray-700 text-center">{row.เงินปันผล}%</td>
                                        <td className="p-3 border-t dark:border-gray-700 text-center">{row.ความผันผวน}%</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* คำแนะนำ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-800 rounded-xl p-6 transition-colors">
                    <h3 className="font-bold text-green-800 dark:text-green-300 mb-3">Tax Efficient Tips สำหรับคนไทย</h3>
                    <ul className="space-y-2 text-sm text-green-700 dark:text-green-400">
                        <li>• ลด SCHD เพราะ dividend ถูกหักภาษีสูง (35%)</li>
                        <li>• เพิ่ม VTI, QQQ (dividend ต่ำ)</li>
                        <li>• Google ไม่จ่าย dividend = tax efficient</li>
                        <li>• Gold ไม่มีภาษีระหว่างถือ</li>
                        <li>• โฟกัส capital gains แทน dividend</li>
                    </ul>
                </div>

                <div className="bg-amber-50 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-800 rounded-xl p-6 transition-colors">
                    <h3 className="font-bold text-amber-800 dark:text-amber-300 mb-3">วิธีใช้เครื่องมือ</h3>
                    <ul className="space-y-2 text-sm text-amber-700 dark:text-amber-400">
                        <li>• ลากแถบหรือพิมพ์ตัวเลขเพื่อปรับสัดส่วน</li>
                        <li>• ดูเส้น "หลังภาษี" สีชมพูเพื่อเห็นผลจริง</li>
                        <li>• คลิกปุ่มด้านบนเพื่อโหลดพอร์ตสำเร็จ</li>
                        <li>• เปรียบเทียบกับ Tax Efficient (สีเขียว)</li>
                        <li>• รวมต้องเท่ากับ 100% เท่านั้น</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default ImprovedPortfolioComparison;
