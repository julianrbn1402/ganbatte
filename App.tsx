import React, { useState } from 'react';
import ReportHmTab from './components/ReportHmTab';
import MfMicroTab from './components/MfMicroTab';
import MfMacroTab from './components/MfMacroTab';
import JumlahHaulerTab from './components/JumlahHaulerTab';
import Logo from './components/Logo';
import Hd785Sketch from './components/Hd785Sketch';
import Pc2000Sketch from './components/Pc2000Sketch';

const TABS = ['Report HM', 'MF Macro', 'MF Micro', 'Jumlah Hauler'];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState(TABS[0]);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Report HM':
        return <ReportHmTab />;
      case 'MF Macro':
        return <MfMacroTab />;
      case 'MF Micro':
        return <MfMicroTab />;
      case 'Jumlah Hauler':
        return <JumlahHaulerTab />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-amber-50">
      <header className="bg-amber-200 shadow-lg relative overflow-hidden">
        <div 
          className="absolute inset-0 flex items-center justify-between text-amber-800 opacity-10 pointer-events-none"
          aria-hidden="true"
        >
          <Hd785Sketch className="w-48 h-auto -translate-x-1/4" />
          <Pc2000Sketch className="w-48 h-auto translate-x-1/4" />
        </div>
        <div className="container mx-auto px-4 py-4 relative z-10">
          <div className="flex items-center gap-3 text-amber-800">
            <Logo />
            <h1 className="text-3xl font-bold tracking-wider">Ganbatte</h1>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto p-4">
        <div className="mb-6 border-b border-gray-200">
          <nav className="-mb-px flex space-x-4" aria-label="Tabs">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`${
                  activeTab === tab
                    ? 'border-amber-600 text-amber-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 focus:outline-none`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
        
        <div>{renderTabContent()}</div>
      </main>

      <footer className="text-center py-4 text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} Ganbatte App. All rights reserved.</p>
        <p>by Navila Yasmin</p>
      </footer>
    </div>
  );
};

export default App;