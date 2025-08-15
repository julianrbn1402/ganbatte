import React from 'react';

interface PlaceholderTabProps {
  title: string;
}

const PlaceholderTab: React.FC<PlaceholderTabProps> = ({ title }) => {
  return (
    <div className="p-8 bg-white rounded-lg shadow-md animate-fade-in text-center">
      <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-amber-100 mb-6">
         <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
           <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
         </svg>
      </div>
      <h2 className="text-3xl font-bold text-gray-700">{title}</h2>
      <p className="mt-4 text-gray-500 max-w-md mx-auto">Fitur ini sedang dalam pengembangan dan akan segera tersedia. Terima kasih atas kesabaran Anda!</p>
    </div>
  );
};

export default PlaceholderTab;