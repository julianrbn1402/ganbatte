import React, { useState, useEffect, useCallback } from 'react';
import { Report } from '../types';

// Constants
const HOURS = ['01', '03', '05', '07', '09', '11', '13', '15', '17', '19', '21', '23'];
const UNITS = ['EX1873', 'EX1875', 'EX1827', 'EX1848'];
const MANUAL_HM_AWAL_HOURS = ['07', '13', '15', '23'];
const HM_CONVERSION_FACTOR = 0.016666666666666666;

// --- UTILITY & HOOK ---

// Custom hook for persisting state to localStorage
const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
    const [storedValue, setStoredValue] = useState<T>(() => {
        try {
            const item = window.localStorage.getItem(key);
            if (item) {
                const parsedItem = JSON.parse(item);
                if (Array.isArray(parsedItem)) {
                    const oneMonthAgo = new Date();
                    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
                    const filtered = parsedItem.filter((report: any) => new Date(report.tanggal) >= oneMonthAgo);
                    
                    // Data migration for old structure
                    return filtered.map((report: any) => {
                        if (report.selisihHm !== undefined && report.hmProduktif === undefined) {
                            const hmProduktif = report.selisihHm;
                            const selisihTotalHm = report.hmAkhir - report.hmAwal;
                            const efisiensiKerja = selisihTotalHm > 0 ? (hmProduktif / selisihTotalHm) * 100 : 0;
                            const { selisihHm, ...rest } = report;
                            return { ...rest, hmProduktif, efisiensiKerja: parseFloat(efisiensiKerja.toFixed(2)) };
                        }
                        return report;
                    }) as T;
                }
                return parsedItem;
            }
            return initialValue;
        } catch (error) {
            console.error(error);
            return initialValue;
        }
    });

    const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
        } catch (error) {
            console.error(error);
        }
    };

    return [storedValue, setValue];
};


// CSV Exporter Utility
const exportToCsv = (data: Report[], filename: string) => {
    if (data.length === 0) {
        alert('Tidak ada data untuk diekspor.');
        return;
    }

    const columns = [
        { header: 'Tanggal', key: 'tanggal' },
        { header: 'Jam', key: 'jam', format: (val: string) => `${val}:00` },
        { header: 'Unit', key: 'unit' },
        { header: 'HM Awal', key: 'hmAwal', format: (val: number) => val.toLocaleString('id-ID', { useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2 }) },
        { header: 'HM Akhir', key: 'hmAkhir', format: (val: number) => val.toLocaleString('id-ID', { useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2 }) },
        { header: 'Pindah Front', key: 'pindahFront', format: (val: number) => val.toLocaleString('id-ID', { useGrouping: false, maximumFractionDigits: 2 }) },
        { header: 'Pindah Layer', key: 'pindahLayer', format: (val: number) => val.toLocaleString('id-ID', { useGrouping: false, maximumFractionDigits: 2 }) },
        { header: 'HM Produktif', key: 'hmProduktif', format: (val: number) => val.toLocaleString('id-ID', { useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2 }) },
        { header: 'Efisiensi Kerja (%)', key: 'efisiensiKerja', format: (val: number) => val.toLocaleString('id-ID', { useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2 }) },
        { header: 'Remarks', key: 'remarks' },
    ];

    const headerRow = columns.map(c => c.header).join(';');

    const dataRows = data.map(row =>
        columns.map(col => {
            const key = col.key as keyof Report;
            const value = row[key];
            
            let formattedValue = '';
            if (value !== null && value !== undefined) {
                formattedValue = col.format ? (col.format as any)(value) : String(value);
            }
            
            // Escape double quotes and wrap everything in double quotes
            return `"${formattedValue.replace(/"/g, '""')}"`;
        }).join(';')
    );

    const csvContent = [headerRow, ...dataRows].join('\n');
    // Add BOM for Excel compatibility and use semicolon as separator
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');

    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${filename}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

// --- SUB-COMPONENTS ---

const ReportFormComponent: React.FC<{
    onSubmit: (report: Report) => void;
    allReports: Report[];
}> = ({ onSubmit, allReports }) => {
    const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
    const [jam, setJam] = useState(HOURS[3]); // Default to 07
    const [unit, setUnit] = useState(UNITS[0]);
    const [hmAwal, setHmAwal] = useState('');
    const [hmAkhir, setHmAkhir] = useState('');
    const [pindahFront, setPindahFront] = useState('');
    const [pindahLayer, setPindahLayer] = useState('');
    const [hmProduktif, setHmProduktif] = useState(0);
    const [efisiensiKerja, setEfisiensiKerja] = useState(0);
    const [remarks, setRemarks] = useState('');
    const [isHmAwalManual, setIsHmAwalManual] = useState(true);
    const [error, setError] = useState('');

    const handleNumericInput = (setter: React.Dispatch<React.SetStateAction<string>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Allow numbers, one comma or dot, and up to 2 decimal places
        if (/^$|^\d+([,.]\d{0,2})?$/.test(value)) {
            setter(value);
        }
    };

    const parseNumericValue = (val: string) => parseFloat(val.replace(',', '.')) || 0;

    useEffect(() => {
        const isManual = MANUAL_HM_AWAL_HOURS.includes(jam);
        setIsHmAwalManual(isManual);

        if (!isManual && unit && tanggal) {
            const reportsForUnit = allReports
                .filter(r => r.unit === unit)
                .sort((a, b) => {
                    const dateA = new Date(`${a.tanggal}T${a.jam}:00:00`).getTime();
                    const dateB = new Date(`${b.tanggal}T${b.jam}:00:00`).getTime();
                    return dateB - dateA;
                });
            
            const lastReport = reportsForUnit[0];
            if (lastReport) {
                setHmAwal(String(lastReport.hmAkhir).replace('.',','));
            } else {
                 setHmAwal(''); // Reset if no previous report
            }
        }
    }, [jam, unit, tanggal, allReports]);

    useEffect(() => {
        const awal = parseNumericValue(hmAwal);
        const akhir = parseNumericValue(hmAkhir);
        const front = parseNumericValue(pindahFront);
        const layer = parseNumericValue(pindahLayer);

        if (awal > 0 && akhir > 0 && akhir >= awal) {
            const productiveHm = (akhir - awal) - ((front + layer) * HM_CONVERSION_FACTOR);
            setHmProduktif(parseFloat(productiveHm.toFixed(2)));

            const selisihTotalHm = akhir - awal;
            if(selisihTotalHm > 0){
                const efficiency = (productiveHm / selisihTotalHm) * 100;
                setEfisiensiKerja(parseFloat(efficiency.toFixed(2)));
            } else {
                setEfisiensiKerja(0);
            }
        } else {
            setHmProduktif(0);
            setEfisiensiKerja(0);
        }
    }, [hmAwal, hmAkhir, pindahFront, pindahLayer]);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalHmAwal = parseNumericValue(hmAwal);
        const finalHmAkhir = parseNumericValue(hmAkhir);

        if (!tanggal || !jam || !unit || !hmAwal || !hmAkhir) {
            setError('Field Tanggal, Jam, Unit, HM Awal, dan HM Akhir wajib diisi.');
            return;
        }
        if (finalHmAkhir < finalHmAwal) {
            setError('HM Akhir tidak boleh lebih kecil dari HM Awal.');
            return;
        }
        setError('');

        const newReport: Report = {
            id: new Date().toISOString(),
            tanggal,
            jam,
            unit,
            hmAwal: finalHmAwal,
            hmAkhir: finalHmAkhir,
            pindahFront: parseNumericValue(pindahFront),
            pindahLayer: parseNumericValue(pindahLayer),
            hmProduktif,
            efisiensiKerja,
            remarks
        };
        onSubmit(newReport);
        // Reset form
        setHmAkhir('');
        setPindahFront('');
        setPindahLayer('');
        setRemarks('');
        setHmProduktif(0);
        setEfisiensiKerja(0);
        // Do not reset hm Awal as it might be needed for next entry
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8 animate-fade-in">
            <h2 className="text-2xl font-bold text-amber-700 mb-4 border-b pb-2">Form Laporan HM</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
                    <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Jam</label>
                    <select value={jam} onChange={e => setJam(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500">
                        {HOURS.map(h => <option key={h} value={h}>{h}:00</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                    <select value={unit} onChange={e => setUnit(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500">
                        {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="hmAwal" className="block text-sm font-medium text-gray-700 mb-1">HM Awal</label>
                    <input id="hmAwal" type="text" value={hmAwal} onChange={handleNumericInput(setHmAwal)} readOnly={!isHmAwalManual} placeholder="1400,10" className={`w-full p-2 border rounded-md shadow-sm ${!isHmAwalManual ? 'bg-gray-200 text-gray-500' : 'border-gray-300 focus:ring-amber-500 focus:border-amber-500'}`} required />
                </div>
                <div>
                    <label htmlFor="hmAkhir" className="block text-sm font-medium text-gray-700 mb-1">HM Akhir</label>
                    <input id="hmAkhir" type="text" value={hmAkhir} onChange={handleNumericInput(setHmAkhir)} placeholder="1402,10" className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" required />
                </div>
                <div>
                    <label htmlFor="pindahFront" className="block text-sm font-medium text-gray-700 mb-1">Lama Pindah Front (menit)</label>
                    <input id="pindahFront" type="text" value={pindahFront} onChange={handleNumericInput(setPindahFront)} placeholder="0" className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
                </div>
                <div>
                    <label htmlFor="pindahLayer" className="block text-sm font-medium text-gray-700 mb-1">Lama Pindah Layer (menit)</label>
                    <input id="pindahLayer" type="text" value={pindahLayer} onChange={handleNumericInput(setPindahLayer)} placeholder="0" className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">HM Produktif</label>
                    <input type="text" value={hmProduktif.toLocaleString('id-ID', {useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2})} readOnly className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-gray-200 text-gray-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Efisiensi Kerja (%)</label>
                    <input type="text" value={efisiensiKerja.toLocaleString('id-ID', {useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2})} readOnly className="w-full p-2 border border-gray-300 rounded-md shadow-sm bg-gray-200 text-gray-500" />
                </div>
                <div className="md:col-span-2 lg:col-span-2">
                    <label htmlFor="remarks" className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                    <input id="remarks" type="text" value={remarks} onChange={e => setRemarks(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
                </div>
                <div className="flex items-end">
                    <button type="submit" className="w-full bg-amber-600 text-white font-bold py-2 px-4 rounded-md hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-all duration-200">
                        Submit Laporan
                    </button>
                </div>
                {error && <p className="text-red-500 text-sm md:col-span-2 lg:col-span-4">{error}</p>}
            </form>
        </div>
    );
};

const ReportDisplayComponent: React.FC<{
    reports: Report[];
}> = ({ reports }) => {
    const today = new Date().toISOString().split('T')[0];
    const [startDate, setStartDate] = useState(today);
    const [endDate, setEndDate] = useState(today);

    const filteredReports = reports.filter(report => {
        const reportDate = report.tanggal;
        return reportDate >= startDate && reportDate <= endDate;
    }).sort((a, b) => new Date(`${b.tanggal}T${b.jam}:00:00`).getTime() - new Date(`${a.tanggal}T${a.jam}:00:00`).getTime());

    return (
        <div className="bg-white p-6 rounded-lg shadow-md animate-fade-in">
            <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
                <h2 className="text-2xl font-bold text-amber-700">Hasil Laporan</h2>
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex items-center gap-2">
                        <label htmlFor="startDate" className="text-sm font-medium text-gray-700">Dari:</label>
                        <input id="startDate" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
                    </div>
                    <div className="flex items-center gap-2">
                        <label htmlFor="endDate" className="text-sm font-medium text-gray-700">Sampai:</label>
                        <input id="endDate" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="p-2 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500" />
                    </div>
                    <button onClick={() => exportToCsv(filteredReports, `Laporan_HM_${startDate}_${endDate}`)} className="bg-green-600 text-white font-bold py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                        Download Excel
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {['Tanggal', 'Jam', 'Unit', 'HM Awal', 'HM Akhir', 'Pindah Front', 'Pindah Layer', 'HM Produktif', 'Efisiensi Kerja (%)', 'Remarks'].map(header => (
                                <th key={header} className="px-6 py-3 text-left text-xs font-medium text-amber-700 uppercase tracking-wider">{header}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredReports.length > 0 ? filteredReports.map(report => (
                            <tr key={report.id} className="hover:bg-amber-50 transition-colors duration-150">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{report.tanggal}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.jam}:00</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.unit}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.hmAwal.toLocaleString('id-ID', { useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.hmAkhir.toLocaleString('id-ID', { useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.pindahFront.toLocaleString('id-ID', { useGrouping: false, maximumFractionDigits: 2 })}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.pindahLayer.toLocaleString('id-ID', { useGrouping: false, maximumFractionDigits: 2 })}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold">{report.hmProduktif.toLocaleString('id-ID', {useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-semibold">{report.efisiensiKerja.toLocaleString('id-ID', { useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2 })}%</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate">{report.remarks}</td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={10} className="text-center py-10 text-gray-500">Tidak ada data laporan pada rentang tanggal yang dipilih.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


// --- MAIN COMPONENT ---
const ReportHmTab: React.FC = () => {
    const [reports, setReports] = useLocalStorage<Report[]>('hmReports', []);

    const handleReportSubmit = useCallback((newReport: Report) => {
        setReports(prevReports => [...prevReports, newReport]);
    }, [setReports]);

    return (
        <div>
            <ReportFormComponent onSubmit={handleReportSubmit} allReports={reports} />
            <ReportDisplayComponent reports={reports} />
        </div>
    );
};

export default ReportHmTab;