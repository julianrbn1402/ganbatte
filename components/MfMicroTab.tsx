import React, { useState, useEffect } from 'react';

// --- SUB-COMPONENTS ---

const MfMicroCalculator: React.FC = () => {
    // State for inputs
    const [jumlahHd, setJumlahHd] = useState('');
    const [servingTime, setServingTime] = useState('');
    const [cycleTimeHd, setCycleTimeHd] = useState('');
    
    // State for calculated values
    const [mfMicro, setMfMicro] = useState(0);
    const [saran, setSaran] = useState('');

    const handleNumericInput = (setter: React.Dispatch<React.SetStateAction<string>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (/^$|^\d+([,.]\d{0,2})?$/.test(value)) {
            setter(value);
        }
    };

    const parseNumericValue = (val: string) => parseFloat(val.replace(',', '.')) || 0;

    useEffect(() => {
        const hd = parseNumericValue(jumlahHd);
        const st = parseNumericValue(servingTime);
        const ct = parseNumericValue(cycleTimeHd);

        if (hd > 0 && st > 0 && ct > 0) {
            const result = (hd * st) / ct;
            setMfMicro(parseFloat(result.toFixed(2)));

            if (result < 0.9) {
                setSaran("Potensi Gantung! Improve pada Cycle Time Hauler, Speed HD, Road dan Disposal");
            } else if (result >= 0.9 && result <= 1.0) {
                setSaran("Optimal");
            } else { // result > 1.0
                 setSaran("Potensi Antri! Improve pada Cycle Time Loader, Loading Time, Spotting Time HD, Area Manuver HD");
            }
        } else {
            setMfMicro(0);
            setSaran(''); // Clear suggestion if inputs are not valid
        }

    }, [jumlahHd, servingTime, cycleTimeHd]);
    

    return (
        <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in">
            <h2 className="text-2xl font-bold text-amber-700 mb-4 border-b pb-2">Kalkulator MF Micro</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                    <label htmlFor="jumlahHd" className="block text-sm font-medium text-gray-700 mb-1">Jumlah HD</label>
                    <input id="jumlahHd" type="text" value={jumlahHd} onChange={handleNumericInput(setJumlahHd)} placeholder="0" className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
                </div>
                <div>
                    <label htmlFor="servingTime" className="block text-sm font-medium text-gray-700 mb-1">Serving Time (menit)</label>
                    <input id="servingTime" type="text" value={servingTime} onChange={handleNumericInput(setServingTime)} placeholder="0" className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
                </div>
                <div>
                    <label htmlFor="cycleTimeHd" className="block text-sm font-medium text-gray-700 mb-1">Cycle Time HD (menit)</label>
                    <input id="cycleTimeHd" type="text" value={cycleTimeHd} onChange={handleNumericInput(setCycleTimeHd)} placeholder="0" className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">MF Micro</label>
                    <input type="text" value={mfMicro.toLocaleString('id-ID', {useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2})} readOnly className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-gray-200 text-gray-500" />
                </div>
                <div className="md:col-span-2 lg:col-span-3">
                     <label className="block text-sm font-medium text-gray-700 mb-1">Saran</label>
                     <textarea value={saran} readOnly className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-gray-100 text-gray-600 font-medium h-24 resize-none" />
                </div>
            </div>
        </div>
    );
};


// --- MAIN COMPONENT ---
const MfMicroTab: React.FC = () => {
    return (
        <div>
            <MfMicroCalculator />
        </div>
    );
};

export default MfMicroTab;