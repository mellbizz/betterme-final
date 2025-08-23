import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Edit3, Check, X, Settings } from 'lucide-react';
import { Room, Wall, Opening } from '../types';
import { WallInput } from './WallInput';
import { OpeningInput } from './OpeningInput';
import { CeilingInput } from './CeilingInput';
import { calculateRoomArea, formatArea } from '../utils/calculations';
import { v4 as uuidv4 } from 'uuid';

const UNIT_OPTIONS = [
  { value: 'ft', label: 'Feet (ft)' },
  { value: 'm', label: 'Meters (m)' },
  { value: 'cm', label: 'Centimeters (cm)' },
  { value: 'mm', label: 'Millimeters (mm)' },
  { value: 'in', label: 'Inches (in)' }
];

interface RoomCardProps {
  room: Room;
  onUpdateRoom: (id: string, updates: Partial<Room>) => void;
  onRemoveRoom: (id: string) => void;
}

export const RoomCard: React.FC<RoomCardProps> = ({
  room,
  onUpdateRoom,
  onRemoveRoom
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(room.name);

  const summary = calculateRoomArea(room);

  const handleAddWall = (wallData: Omit<Wall, 'id'>) => {
    const newWall: Wall = { ...wallData, id: uuidv4() };
    onUpdateRoom(room.id, { walls: [...room.walls, newWall] });
  };

  const handleUpdateDefaultHeight = (height: number) => {
    onUpdateRoom(room.id, { defaultHeight: height });
  };

  const handleUpdateUnit = (unit: 'ft' | 'cm' | 'mm' | 'm' | 'in') => {
    onUpdateRoom(room.id, { unit });
  };

  const handleRemoveWall = (wallId: string) => {
    onUpdateRoom(room.id, { walls: room.walls.filter(w => w.id !== wallId) });
  };

  const handleUpdateWall = (wallId: string, updates: Partial<Wall>) => {
    onUpdateRoom(room.id, {
      walls: room.walls.map(w => w.id === wallId ? { ...w, ...updates } : w)
    });
  };

  const handleAddOpening = (openingData: Omit<Opening, 'id'>) => {
    const newOpening: Opening = { ...openingData, id: uuidv4() };
    onUpdateRoom(room.id, { openings: [...room.openings, newOpening] });
  };

  const handleRemoveOpening = (openingId: string) => {
    onUpdateRoom(room.id, { openings: room.openings.filter(o => o.id !== openingId) });
  };

  const handleUpdateOpening = (openingId: string, updates: Partial<Opening>) => {
    onUpdateRoom(room.id, {
      openings: room.openings.map(o => o.id === openingId ? { ...o, ...updates } : o)
    });
  };

  const handleUpdateCeiling = (ceiling: { length: number; width: number; includeCeiling: boolean }) => {
    onUpdateRoom(room.id, { ceiling });
  };

  const handleSaveName = () => {
    if (editedName.trim()) {
      onUpdateRoom(room.id, { name: editedName.trim() });
    } else {
      setEditedName(room.name);
    }
    setIsEditingName(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveName();
    } else if (e.key === 'Escape') {
      setEditedName(room.name);
      setIsEditingName(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          {isEditingName ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                onKeyPress={handleKeyPress}
                className="text-xl font-bold text-gray-800 border-b-2 border-blue-500 bg-transparent focus:outline-none"
                autoFocus
              />
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleSaveName}
                className="text-green-600 hover:text-green-700"
              >
                <Check className="w-4 h-4" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  setEditedName(room.name);
                  setIsEditingName(false);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-gray-800">{room.name}</h3>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsEditingName(true)}
                className="text-gray-400 hover:text-gray-600"
              >
                <Edit3 className="w-4 h-4" />
              </motion.button>
            </div>
          )}
        </div>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onRemoveRoom(room.id)}
          className="text-red-500 hover:text-red-700 transition-colors"
        >
          <Trash2 className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Room Settings */}
      <div className="bg-gray-50 p-4 rounded-lg mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Settings className="w-4 h-4 text-gray-600" />
          <h4 className="font-semibold text-gray-700">Room Settings</h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Default Wall Height
            </label>
            <input
              type="number"
              value={room.defaultHeight}
              onChange={(e) => handleUpdateDefaultHeight(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              step="0.1"
              min="0"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Measurement Unit
            </label>
            <select
              value={room.unit}
              onChange={(e) => handleUpdateUnit(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {UNIT_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Ceiling Dimensions
            </label>
            <div className="text-sm text-gray-600 bg-white p-2 rounded border">
              {room.ceiling?.includeCeiling ? (
                `${room.ceiling.length} × ${room.ceiling.width} ${room.unit}`
              ) : (
                'Not included'
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6 mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WallInput
          walls={room.walls}
          defaultHeight={room.defaultHeight}
          unit={room.unit}
          onAddWall={handleAddWall}
          onRemoveWall={handleRemoveWall}
          onUpdateWall={handleUpdateWall}
        />
        <OpeningInput
          openings={room.openings}
          unit={room.unit}
          onAddOpening={handleAddOpening}
          onRemoveOpening={handleRemoveOpening}
          onUpdateOpening={handleUpdateOpening}
        />
        </div>
        <CeilingInput
          ceiling={room.ceiling}
          unit={room.unit}
          onUpdateCeiling={handleUpdateCeiling}
        />
      </div>

      <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 rounded-lg">
        <h5 className="font-semibold text-gray-700 mb-3">Room Summary</h5>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Total Wall Area:</span>
            <div className="font-bold text-blue-600">{formatArea(summary.totalWallArea)} sq {room.unit}</div>
          </div>
          <div>
            <span className="text-gray-600">Openings Area:</span>
            <div className="font-bold text-amber-600">{formatArea(summary.totalOpeningsArea)} sq {room.unit}</div>
          </div>
          <div>
            <span className="text-gray-600">Ceiling Area:</span>
            <div className="font-bold text-purple-600">{formatArea(summary.ceilingArea)} sq {room.unit}</div>
          </div>
          <div>
            <span className="text-gray-600">Net Area:</span>
            <div className="font-bold text-green-600 text-lg">{formatArea(summary.netArea)} sq {room.unit}</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};