'use client';

import { useState } from 'react';
import { api, Produzione } from '@/src/lib/api';

interface EditProduzioneFormProps {
  produzione: Produzione;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function EditProduzioneForm({ produzione, onSuccess, onCancel }: EditProduzioneFormProps) {
  const [formData, setFormData] = useState({
    data: produzione.data.split('T')[0], // Estrae solo la data
    kwh_prodotti: produzione.kwh_prodotti.toString(),
    ore_funzionamento: produzione.ore_funzionamento.toString(),
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await api.updateProduzione(produzione.id, {
        id_impianto: produzione.id_impianto,
        data: formData.data,
        kwh_prodotti: parseFloat(formData.kwh_prodotti),
        ore_funzionamento: parseFloat(formData.ore_funzionamento),
      });

      onSuccess();
    } catch (err) {
      setError('Errore nell\'aggiornamento della produzione');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Modifica Produzione
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data *</label>
            <input
              type="date"
              value={formData.data}
              onChange={(e) => setFormData({ ...formData, data: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {loading ? 'Salvataggio...' : 'Salva Modifiche'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-md hover:bg-gray-300 transition"
            >
              Annulla
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
