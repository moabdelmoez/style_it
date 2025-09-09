import React from 'react';
import type { ImageData } from '../types';
import { Icon } from './Icon';

interface ImagePreviewProps {
  image: ImageData;
  onRemove: () => void;
}

export const ImagePreview: React.FC<ImagePreviewProps> = ({ image, onRemove }) => {
  return (
    <div className="relative group bg-gray-100 rounded-lg overflow-hidden shadow-sm">
      <img
        src={`data:${image.mimeType};base64,${image.base64}`}
        alt={image.name}
        className="w-full h-64 object-contain"
      />
      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity flex items-center justify-center">
        <button
          onClick={onRemove}
          className="w-10 h-10 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity transform scale-75 group-hover:scale-100"
          aria-label="Remove image"
        >
          <Icon name="trash" className="w-5 h-5" />
        </button>
      </div>
       <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-40 text-white text-xs p-1 truncate">
        {image.name}
      </div>
    </div>
  );
};