'use client';

import { useEffect, useState } from 'react';
import { api, Impianto, ProduzioneStats } from '@/src/lib/api';
import SolarPanelCard from '@/src/components/SolarPanelCard';
import ImpiantoForm from '@/src/components/ImpiantoForm';

export default function Home() {
  const [impianti, setImpianti] = useState<Impianto[]>([]);
  const [stats, setStats] = useState<ProduzioneStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingImpianto, setEditingImpianto] = useState<Impianto | undefined>();

  const loadData = async () => {
    try {
      const [impiantiData, statsData] = await Promise.all([
        api.getImpianti(),
        api.getStats(),
      ]);
      setImpianti(impiantiData);
      setStats(statsData);
    } catch (error) {
      console.error('Errore caricamento dati:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Sei sicuro di voler eliminare questo impianto?')) return;
    
    try {
      await api.deleteImpianto(id);
      await loadData();
    } catch (error) {
      alert('Errore nell\'eliminazione dell\'impianto');
    }
  };

  const handleEdit = (impianto: Impianto) => {
    setEditingImpianto(impianto);
    setShowForm(true);
  };

  const handleFormSuccess = async () => {
    setShowForm(false);
    setEditingImpianto(undefined);
    await loadData();
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-gray-500">Caricamento...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">
            SolarTech Monitor Dashboard
          </h1>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-md hover:bg-blue-700 transition"
          >
            + Nuovo Impianto
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {impianti.map((impianto) => {
            const impiantoStats = stats.find(s => s.id_impianto === impianto.id);
            return (
              <SolarPanelCard 
                key={impianto.id} 
                impianto={impianto} 
                stats={impiantoStats}
                onEdit={() => handleEdit(impianto)}
                onDelete={() => handleDelete(impianto.id)}
              />
            );
          })}
        </div>

        {showForm && (
          <ImpiantoForm
            impianto={editingImpianto}
            onSuccess={handleFormSuccess}
            onCancel={() => {
              setShowForm(false);
              setEditingImpianto(undefined);
            }}
          />
        )}
      </div>
    </main>
  );
}
