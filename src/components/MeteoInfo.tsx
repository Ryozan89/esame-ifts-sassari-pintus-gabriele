'use client';

import { useState, useEffect } from 'react';
import { api } from '@/src/lib/api';

interface MeteoInfoProps {
  impiantoId: number;
  latitudine: number;
  longitudine: number;
}

interface MeteoData {
  shortwave_radiation: number;
  date: string;
}

export default function MeteoInfo({ impiantoId, latitudine, longitudine }: MeteoInfoProps) {
  const [meteoData, setMeteoData] = useState<MeteoData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMeteo = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getMeteoData(impiantoId);
      if (data.daily && data.daily.shortwave_radiation_sum) {
        setMeteoData({
          shortwave_radiation: data.daily.shortwave_radiation_sum[0],
          date: data.daily.time[0],
        });
      }
    } catch (err) {
      setError('Errore nel caricamento dati meteo');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-gray-200">
      <button
        onClick={fetchMeteo}
        disabled={loading}
        className="text-sm bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 disabled:bg-gray-400 transition"
      >
        {loading ? 'Caricamento...' : 'Verifica Meteo'}
      </button>

      {error && (
        <p className="text-sm text-red-500 mt-2">{error}</p>
      )}

      {meteoData && (
        <div className="mt-3 text-sm">
          <p className="font-semibold text-gray-700">Irraggiamento Solare:</p>
          <p className="text-blue-600 font-bold">{meteoData.shortwave_radiation.toFixed(2)} W/m²</p>
          <p className="text-xs text-gray-500">Data: {meteoData.date}</p>
        </div>
      )}
    </div>
  );
}
