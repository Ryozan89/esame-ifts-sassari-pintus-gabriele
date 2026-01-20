'use client';

import { useState } from 'react';
import { api } from '@/src/lib/api';

interface ProduzioneFormProps {
  impiantoId: number;
  onSuccess: () => void;
  onCancel?: () => void;
}

export default function ProduzioneForm({ impiantoId, onSuccess, onCancel }: ProduzioneFormProps) {
  const [formData, setFormData] = useState({
    data: new Date().toISOString().split('T')[0],
    kwh_prodotti: '',
    ore_funzionamento: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await api.createProduzione({
        id_impianto: impiantoId,
        data: formData.data,
        kwh_prodotti: parseFloat(formData.kwh_prodotti),
        ore_funzionamento: parseFloat(formData.ore_funzionamento),
      });

      setFormData({
        data: new Date().toISOString().split('T')[0],
        kwh_prodotti: '',
        ore_funzionamento: '',
      });

      onSuccess();
    } catch (err) {
      setError('Errore nell\'inserimento della produzione');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Inserisci Lettura Manuale</h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Data *</label>
          <input
            type="date"
            value={formData.data}
            onChange={(e) => setFormData({ ...formData, data: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            kWh Prodotti *
          </label>
          <input
            type="number"
            step="0.01"
            value={formData.kwh_prodotti}
            onChange={(e) => setFormData({ ...formData, kwh_prodotti: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Ore Funzionamento *
          </label>
          <input
            type="number"
            step="0.1"
            value={formData.ore_funzionamento}
            onChange={(e) => setFormData({ ...formData, ore_funzionamento: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-green-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 transition"
          >
            {loading ? 'Salvataggio...' : 'Aggiungi Produzione'}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition"
            >
              Annulla
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
