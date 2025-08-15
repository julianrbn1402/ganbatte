import React, { useState, useEffect } from 'react';

// --- SUB-COMPONENTS ---

const JumlahHaulerCalculator: React.FC = () => {
    // State for inputs
    const [cycleTimeHd, setCycleTimeHd] = useState('');
    const [loadingTime, setLoadingTime] = useState('');
    
    // State for calculated value
    const [nHauler, setNHauler] = useState(0);

    const handleNumericInput = (setter: React.Dispatch<React.SetStateAction<string>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Allow numbers, one comma or dot, and up to 2 decimal places
        if (/^$|^\d+([,.]\d{0,2})?$/.test(value)) {
            setter(value);
        }
    };

    const parseNumericValue = (val: string) => parseFloat(val.replace(',', '.')) || 0;

    useEffect(() => {
        const ct = parseNumericValue(cycleTimeHd);
        const lt = parseNumericValue(loadingTime);

        if (lt > 0) {
            const result = ct / lt;
            setNHauler(parseFloat(result.toFixed(2)));
        } else {
            setNHauler(0);
        }
    }, [cycleTimeHd, loadingTime]);
    

    return (
        <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in">
            <h2 className="text-2xl font-bold text-amber-700 mb-4 border-b pb-2">Kalkulator Jumlah Hauler</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                    <label htmlFor="hauler-cycle-time" className="block text-sm font-medium text-gray-700 mb-1">Cycle Time HD (menit)</label>
                    <input 
                        id="hauler-cycle-time" 
                        type="text" 
                        value={cycleTimeHd} 
                        onChange={handleNumericInput(setCycleTimeHd)} 
                        placeholder="0" 
                        className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" 
                    />
                </div>
                <div>
                    <label htmlFor="hauler-loading-time" className="block text-sm font-medium text-gray-700 mb-1">Loading Time (menit)</label>
                    <input 
                        id="hauler-loading-time" 
                        type="text" 
                        value={loadingTime} 
                        onChange={handleNumericInput(setLoadingTime)} 
                        placeholder="0" 
                        className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" 
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">n Hauler</label>
                    <input 
                        type="text" 
                        value={nHauler.toLocaleString('id-ID', {useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2})} 
                        readOnly 
                        className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-gray-200 text-gray-500" 
                    />
                </div>
            </div>
        </div>
    );
};


// --- MAIN COMPONENT ---
const JumlahHaulerTab: React.FC = () => {
    return (
        <div>
            <JumlahHaulerCalculator />
        </div>
    );
};

export default JumlahHaulerTab;