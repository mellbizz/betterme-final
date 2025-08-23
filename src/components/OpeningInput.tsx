import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, X, DoorOpen, Square } from 'lucide-react';
import { Opening } from '../types';

interface OpeningInputProps {
  openings: Opening[];
  unit: string;
  onAddOpening: (opening: Omit<Opening, 'id'>) => void;
  onRemoveOpening: (id: string) => void;
  onUpdateOpening: (id: string, updates: Partial<Opening>) => void;
}

export const OpeningInput: React.FC<OpeningInputProps> = ({
  openings,
  unit,
  onAddOpening,
  onRemoveOpening,
  onUpdateOpening
}) => {
  const [height, setHeight] = useState('7');
  const [width, setWidth] = useState('');
  const [type, setType] = useState<'door' | 'window'>('door');

  const handleAddOpening = () => {
    const h = parseFloat(height);
    const w = parseFloat(width);
    
    if (h > 0 && w > 0) {
      onAddOpening({ height: h, width: w, type });
      setHeight(type === 'door' ? '7' : '3');
      setWidth('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddOpening();
    }
  };

  const handleTypeChange = (newType: 'door' | 'window') => {
    setType(newType);
    // Set typical heights for different opening types
    if (newType === 'door') {
      setHeight('7');
    } else {
      setHeight('3');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-gray-700 flex items-center gap-2">
          <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
          Doors & Windows
        </h4>
      </div>
      
      <div className="bg-amber-50 p-2 rounded-lg text-xs text-amber-700 mb-4">
        💡 Doors typically 7{unit} high, windows 3{unit} high. Adjust as needed.
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Type
          </label>
          <select
            value={type}
            onChange={(e) => handleTypeChange(e.target.value as 'door' | 'window')}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
          >
            <option value="door">Door</option>
            <option value="window">Window</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Height ({unit})
          </label>
          <input
            type="number"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
            placeholder="7"
            step="0.1"
            min="0"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Width ({unit})
          </label>
          <input
            type="number"
            value={width}
            onChange={(e) => setWidth(e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
            placeholder="3"
            step="0.1"
            min="0"
          />
        </div>
        <div className="flex items-end">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddOpening}
            className="w-full bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Opening
          </motion.button>
        </div>
      </div>

      {openings.length > 0 && (
        <div className="space-y-2">
          {openings.map((opening, index) => (
            <motion.div
              key={opening.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
            >
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  {opening.type === 'door' ? (
                    <DoorOpen className="w-4 h-4 text-amber-600" />
                  ) : (
                    <Square className="w-4 h-4 text-amber-600" />
                  )}
                  <span className="text-sm font-medium text-gray-600">
                    {opening.type.charAt(0).toUpperCase() + opening.type.slice(1)} {index + 1}:
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={opening.height}
                    onChange={(e) => onUpdateOpening(opening.id, { height: parseFloat(e.target.value) || 0 })}
                    className="w-16 px-2 py-1 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-amber-500"
                    step="0.1"
                    min="0"
                  />
                  <span className="text-xs text-gray-500">×</span>
                  <input
                    type="number"
                    value={opening.width}
                    onChange={(e) => onUpdateOpening(opening.id, { width: parseFloat(e.target.value) || 0 })}
                    className="w-16 px-2 py-1 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-amber-500"
                    step="0.1"
                    min="0"
                  />
                  <span className="text-xs text-gray-500">{unit}</span>
                </div>
                <span className="text-sm text-gray-800 font-medium">
                  = {(opening.height * opening.width).toFixed(2)} sq {unit}
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => onRemoveOpening(opening.id)}
                className="text-red-500 hover:text-red-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};