'use client';

import { useState, useEffect } from 'react';
import { api, StoricoDettagliato, Produzione } from '@/src/lib/api';
import EditProduzioneForm from './EditProduzioneForm';

interface StoricoTableProps {
  impiantoId: number;
}

export default function StoricoTable({ impiantoId }: StoricoTableProps) {
  const [storico, setStorico] = useState<StoricoDettagliato | null>(null);
  const [loading, setLoading] = useState(true);
  const [limite, setLimite] = useState(30);
  const [editingProduzione, setEditingProduzione] = useState<Produzione | null>(null);

  useEffect(() => {
    loadStorico();
  }, [impiantoId, limite]);

  const loadStorico = async () => {
    setLoading(true);
    try {
      const data = await api.getStorico(impiantoId, limite);
      setStorico(data);
    } catch (error) {
      console.error('Errore caricamento storico:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatoImpianto = (performance: number, irraggiamento: number | null) => {
    if (!irraggiamento) return { label: 'N/A', color: 'text-gray-500' };
    
    // irraggiamento è in MJ/m² (energia totale giornaliera)
    // Valori tipici estivi in Italia: 20-30 MJ/m²
    // Giornata nuvolosa: < 15 MJ/m²
    // Giornata normale: 15-25 MJ/m²
    // Giornata molto soleggiata: > 25 MJ/m²
    
    if (irraggiamento > 20 && performance < 0.5) {
      return { label: '⚠️ Possibile Guasto', color: 'text-red-600 font-bold' };
    }
    if (irraggiamento < 15) {
      return { label: '☁️ Nuvoloso', color: 'text-gray-600' };
    }
    if (performance > 0.7) {
      return { label: '✅ Ottimale', color: 'text-green-600' };
    }
    return { label: '⚡ Normale', color: 'text-blue-600' };
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Sei sicuro di voler eliminare questa produzione?')) return;
    
    try {
      await api.deleteProduzione(id);
      loadStorico();
    } catch (error) {
      alert('Errore nell\'eliminazione della produzione');
    }
  };

  const handleEdit = (entry: any) => {
    setEditingProduzione({
      id: entry.id,
      id_impianto: impiantoId,
      data: entry.data,
      kwh_prodotti: entry.kwh_prodotti,
      ore_funzionamento: entry.ore_funzionamento,
    });
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Caricamento storico...</div>;
  }

  if (!storico || storico.storico.length === 0) {
    return <div className="text-center py-8 text-gray-500">Nessun dato disponibile</div>;
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">
            Storico: {storico.nome_parco}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => setLimite(10)}
              className={`px-3 py-1 rounded text-sm transition ${limite === 10 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Ultimi 10
            </button>
            <button
              onClick={() => setLimite(30)}
              className={`px-3 py-1 rounded text-sm transition ${limite === 30 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Ultimi 30
            </button>
            <button
              onClick={() => setLimite(100)}
              className={`px-3 py-1 rounded text-sm transition ${limite === 100 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Tutti
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Produzione (kWh)
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ore Funz.
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Performance %
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Irraggiamento (MJ/m²)
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stato
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Azioni
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {storico.storico.map((entry, index) => {
                const performancePerc = (entry.performance_ratio * 100).toFixed(1);
                const stato = getStatoImpianto(entry.performance_ratio, entry.irraggiamento);
                
                return (
                  <tr key={index} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                      {new Date(entry.data).toLocaleDateString('it-IT')}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-green-600">
                      {entry.kwh_prodotti.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                      {entry.ore_funzionamento.toFixed(1)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm">
                      <span className={`font-semibold ${parseFloat(performancePerc) > 70 ? 'text-green-600' : 'text-red-500'}`}>
                        {performancePerc}%
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-blue-600 font-medium">
                      {entry.irraggiamento ? entry.irraggiamento.toFixed(2) : 'N/A'}
                    </td>
                    <td className={`px-4 py-3 whitespace-nowrap text-sm ${stato.color}`}>
                      {stato.label}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(entry)}
                          className="text-blue-600 hover:text-blue-800 font-medium text-base"
                          title="Modifica"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDelete(entry.id)}
                          className="text-red-600 hover:text-red-800 font-medium text-base"
                          title="Elimina"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Statistiche sommario */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
          <div className="bg-green-50 rounded p-3">
            <p className="text-xs text-gray-600 mb-1">Produzione Totale</p>
            <p className="text-lg font-bold text-green-600">
              {storico.storico.reduce((sum, entry) => sum + entry.kwh_prodotti, 0).toFixed(2)} kWh
            </p>
          </div>
          <div className="bg-blue-50 rounded p-3">
            <p className="text-xs text-gray-600 mb-1">Media Giornaliera</p>
            <p className="text-lg font-bold text-blue-600">
              {(storico.storico.reduce((sum, entry) => sum + entry.kwh_prodotti, 0) / storico.storico.length).toFixed(2)} kWh
            </p>
          </div>
          <div className="bg-yellow-50 rounded p-3">
            <p className="text-xs text-gray-600 mb-1">Performance Media</p>
            <p className="text-lg font-bold text-yellow-600">
              {(storico.storico.reduce((sum, entry) => sum + entry.performance_ratio, 0) / storico.storico.length * 100).toFixed(1)}%
            </p>
          </div>
          <div className="bg-purple-50 rounded p-3">
            <p className="text-xs text-gray-600 mb-1">Irraggiamento Medio</p>
            <p className="text-lg font-bold text-purple-600">
              {storico.storico.filter(e => e.irraggiamento).length > 0
                ? (storico.storico.reduce((sum, entry) => sum + (entry.irraggiamento || 0), 0) / 
                   storico.storico.filter(e => e.irraggiamento).length).toFixed(2)
                : 'N/A'} MJ/m²
            </p>
          </div>
        </div>

        {/* Legenda */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs font-semibold text-gray-700 mb-2">Legenda Stati:</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
            <div><span className="text-green-600 font-semibold">✅ Ottimale:</span> Performance &gt; 70%</div>
            <div><span className="text-blue-600 font-semibold">⚡ Normale:</span> Performance media</div>
            <div><span className="text-gray-600 font-semibold">☁️ Nuvoloso:</span> Irraggiamento &lt; 15 MJ/m²</div>
            <div><span className="text-red-600 font-semibold">⚠️ Guasto:</span> Alta radiazione (&gt;20 MJ/m²), bassa produzione</div>
          </div>
        </div>
      </div>

      {/* Modal per editing */}
      {editingProduzione && (
        <EditProduzioneForm
          produzione={editingProduzione}
          onSuccess={() => {
            setEditingProduzione(null);
            loadStorico();
          }}
          onCancel={() => setEditingProduzione(null)}
        />
      )}
    </>
  );
}
