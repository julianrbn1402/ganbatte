import React, { useState, useEffect } from 'react';

const MfMacroTab: React.FC = () => {
    // State for inputs
    const [nHauler, setNHauler] = useState('');
    const [jarak, setJarak] = useState('');
    const [konversiJarak, setKonversiJarak] = useState('');
    const [prodtyLoader, setProdtyLoader] = useState('');
    
    // State for calculated values
    const [prodtyHauler, setProdtyHauler] = useState(0);
    const [mfMacro, setMfMacro] = useState(0);

    const handleNumericInput = (setter: React.Dispatch<React.SetStateAction<string>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (/^$|^\d+([,.]\d{0,2})?$/.test(value)) {
            setter(value);
        }
    };

    const handleNumericInputUnlimitedDecimals = (setter: React.Dispatch<React.SetStateAction<string>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Allow numbers, one comma or dot, and unlimited decimal places
        if (/^$|^\d+([,.]\d*)?$/.test(value)) {
            setter(value);
        }
    };

    const parseNumericValue = (val: string) => parseFloat(val.replace(',', '.')) || 0;

    useEffect(() => {
        const nHaulerVal = parseNumericValue(nHauler);
        const konversiJarakVal = parseNumericValue(konversiJarak);
        const prodtyLoaderVal = parseNumericValue(prodtyLoader);

        const calculatedProdtyHauler = konversiJarakVal > 0 ? (231 / konversiJarakVal) : 0;
        setProdtyHauler(parseFloat(calculatedProdtyHauler.toFixed(2)));

        if (prodtyLoaderVal > 0) {
            const result = (nHaulerVal * calculatedProdtyHauler) / prodtyLoaderVal;
            setMfMacro(parseFloat(result.toFixed(2)));
        } else {
            setMfMacro(0);
        }
    }, [nHauler, konversiJarak, prodtyLoader]);
    

    return (
        <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in">
            <h2 className="text-2xl font-bold text-amber-700 mb-4 border-b pb-2">Kalkulator MF Macro</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                    <label htmlFor="nHauler" className="block text-sm font-medium text-gray-700 mb-1">n Hauler</label>
                    <input id="nHauler" type="text" value={nHauler} onChange={handleNumericInput(setNHauler)} placeholder="0" className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
                </div>
                <div>
                    <label htmlFor="jarak" className="block text-sm font-medium text-gray-700 mb-1">Jarak (KM)</label>
                    <input id="jarak" type="text" value={jarak} onChange={handleNumericInput(setJarak)} placeholder="0" className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
                </div>
                <div>
                    <label htmlFor="konversiJarak" className="block text-sm font-medium text-gray-700 mb-1">Konversi Jarak</label>
                    <input id="konversiJarak" type="text" value={konversiJarak} onChange={handleNumericInputUnlimitedDecimals(setKonversiJarak)} placeholder="0" className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prodty Hauler (BCM/Jam/KM)</label>
                    <input type="text" value={prodtyHauler.toLocaleString('id-ID', {useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2})} readOnly className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-gray-200 text-gray-500" />
                </div>
                <div>
                    <label htmlFor="prodtyLoader" className="block text-sm font-medium text-gray-700 mb-1">Prodty Loader (BCM/Jam)</label>
                    <input id="prodtyLoader" type="text" value={prodtyLoader} onChange={handleNumericInput(setProdtyLoader)} placeholder="0" className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">MF Macro</label>
                    <input type="text" value={mfMacro.toLocaleString('id-ID', {useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2})} readOnly className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-gray-200 text-gray-500" />
                </div>
            </div>
        </div>
    );
};

export default MfMacroTab;