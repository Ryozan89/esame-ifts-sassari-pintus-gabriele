'use client';

import { useState } from 'react';
import { Impianto, ProduzioneStats } from '@/src/lib/api';
import Link from 'next/link';

interface SolarPanelCardProps {
  impianto: Impianto;
  stats?: ProduzioneStats;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function SolarPanelCard({ impianto, stats, onEdit, onDelete }: SolarPanelCardProps) {
  const performancePercentage = stats?.performance_ratio 
    ? (stats.performance_ratio * 100).toFixed(1) 
    : 'N/A';

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
      <h3 className="text-xl font-bold text-gray-800 mb-2">
        {impianto.nome_parco}
      </h3>
      <div className="space-y-2 text-sm text-gray-600">
        <p>Capacità: <span className="font-semibold text-gray-900">{impianto.capacita_max_kw} kW</span></p>
        <p>Coordinate: {impianto.latitudine.toFixed(4)}, {impianto.longitudine.toFixed(4)}</p>
        {stats && (
          <>
            <p className="text-lg font-bold text-green-600 mt-4">
              Totale: {stats.totale_kwh.toFixed(2)} kWh
            </p>
            <p>Performance Ratio: 
              <span className={`font-semibold ml-1 ${
                parseFloat(performancePercentage) > 70 ? 'text-green-600' : 'text-red-500'
              }`}>
                {performancePercentage}%
              </span>
            </p>
          </>
        )}
      </div>

      {/* Link allo storico */}
      <Link 
        href={`/impianti/${impianto.id}`}
        className="mt-4 block text-sm text-green-600 hover:text-green-800 font-medium"
      >
        📊 Vedi Storico Dettagliato →
      </Link>

      {/* Pulsanti Edit e Delete (solo se le funzioni sono passate) */}
      {onEdit && onDelete && (
        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200">
          <button
            onClick={onEdit}
            className="flex-1 text-sm bg-blue-500 text-white py-2 px-3 rounded hover:bg-blue-600 transition font-medium"
          >
            ✏️ Modifica
          </button>
          <button
            onClick={onDelete}
            className="flex-1 text-sm bg-red-500 text-white py-2 px-3 rounded hover:bg-red-600 transition font-medium"
          >
            🗑️ Elimina
          </button>
        </div>
      )}
    </div>
  );
}
