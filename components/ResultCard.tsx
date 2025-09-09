import React, { useState } from 'react';
import type { GeneratedResult } from '../types';
import { Icon } from './Icon';

interface ResultCardProps {
  result: GeneratedResult;
}

type ViewMode = 'result' | 'sideBySide';

export const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('result');

  const baseImageSrc = `data:${result.base.mimeType};base64,${result.base.base64}`;
  const styleImageSrc = `data:${result.style.mimeType};base64,${result.style.base64}`;
  const generatedImageSrc = `data:image/png;base64,${result.generated}`;

  const renderContent = () => {
    switch (viewMode) {
      case 'sideBySide':
        return (
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center">
              <img src={baseImageSrc} alt="Base" className="rounded-md object-cover w-full aspect-square" />
              <p className="text-xs mt-1 font-semibold text-gray-600">Base</p>
            </div>
            <div className="text-center">
              <img src={styleImageSrc} alt="Style" className="rounded-md object-cover w-full aspect-square" />
              <p className="text-xs mt-1 font-semibold text-gray-600">Style</p>
            </div>
            <div className="text-center">
              <img src={generatedImageSrc} alt="Generated" className="rounded-md object-cover w-full aspect-square" />
              <p className="text-xs mt-1 font-semibold text-gray-600">Result</p>
            </div>
          </div>
        );
      case 'result':
      default:
        return <img src={generatedImageSrc} alt="Generated result" className="w-full h-auto object-cover rounded-lg max-w-full aspect-[4/5]" />;
    }
  };

  const ViewButton = ({ mode, iconName, label }: { mode: ViewMode, iconName: 'photo' | 'columns', label: string }) => (
    <button
      onClick={() => setViewMode(mode)}
      className={`px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors ${
        viewMode === mode ? 'bg-fuchsia-600 text-white shadow-md' : 'bg-transparent text-gray-600 hover:bg-fuchsia-100'
      }`}
      aria-pressed={viewMode === mode}
    >
      <Icon name={iconName} className="w-4 h-4 sm:w-5 sm:h-5" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );

  return (
    <div className="bg-white p-4 rounded-xl shadow-lg flex flex-col gap-4">
      <div className="flex justify-center gap-1 p-1 bg-gray-100 rounded-full mx-auto">
        <ViewButton mode="result" iconName="photo" label="Result" />
        <ViewButton mode="sideBySide" iconName="columns" label="Side-by-Side" />
      </div>
      <div className="flex-grow flex items-center justify-center">
        {renderContent()}
      </div>
    </div>
  );
};
