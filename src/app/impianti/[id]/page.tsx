'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api, Impianto } from '@/src/lib/api';
import StoricoTable from '@/src/components/StoricoTable';
import ProduzioneForm from '@/src/components/ProduzioneForm';
import Link from 'next/link';

export default function ImpiantoDetail() {
  const params = useParams();
  const impiantoId = parseInt(params.id as string);
  
  const [impianto, setImpianto] = useState<Impianto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (isNaN(impiantoId)) {
      setError('ID impianto non valido');
      setLoading(false);
      return;
    }

    loadImpianto();
  }, [impiantoId]);

  const loadImpianto = async () => {
    try {
      const data = await api.getImpianto(impiantoId);
      setImpianto(data);
    } catch (err) {
      setError('Impossibile caricare i dati dell\'impianto');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleProduzioneSuccess = () => {
    // Aggiorna la tabella storico cambiando la key
    setRefreshKey(prev => prev + 1);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-gray-500">Caricamento...</div>
      </main>
    );
  }

  if (error || !impianto) {
    return (
      <main className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h1 className="text-2xl font-bold text-red-800">Errore</h1>
            <p className="text-red-600 mt-2">
              {error || 'Impossibile caricare i dati dell\'impianto'}
            </p>
            <Link href="/" className="text-blue-600 hover:text-blue-800 mt-4 inline-block">
              ← Torna alla Dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <Link 
          href="/" 
          className="text-blue-600 hover:text-blue-800 mb-4 inline-block font-medium"
        >
          ← Torna alla Dashboard
        </Link>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            {impianto.nome_parco}
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
            <div>
              <p className="font-semibold text-gray-700">Capacità Massima</p>
              <p className="text-lg text-gray-900">{impianto.capacita_max_kw} kW</p>
            </div>
            <div>
              <p className="font-semibold text-gray-700">Latitudine</p>
              <p className="text-lg text-gray-900">{impianto.latitudine.toFixed(4)}</p>
            </div>
            <div>
              <p className="font-semibold text-gray-700">Longitudine</p>
              <p className="text-lg text-gray-900">{impianto.longitudine.toFixed(4)}</p>
            </div>
          </div>
        </div>

        {/* Form per inserire nuova produzione */}
        <div className="mb-6">
          <ProduzioneForm 
            impiantoId={impiantoId} 
            onSuccess={handleProduzioneSuccess} 
          />
        </div>

        {/* Tabella storico con produzione */}
        <StoricoTable key={refreshKey} impiantoId={impiantoId} />
      </div>
    </main>
  );
}
