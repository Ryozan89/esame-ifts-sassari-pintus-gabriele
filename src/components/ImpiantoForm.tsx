'use client';

import { useState } from 'react';
import { api, Impianto } from '@/src/lib/api';

interface ImpiantoFormProps {
  impianto?: Impianto;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function ImpiantoForm({ impianto, onSuccess, onCancel }: ImpiantoFormProps) {
  const [formData, setFormData] = useState({
    nome_parco: impianto?.nome_parco || '',
    latitudine: impianto?.latitudine?.toString() || '',
    longitudine: impianto?.longitudine?.toString() || '',
    capacita_max_kw: impianto?.capacita_max_kw?.toString() || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = {
        nome_parco: formData.nome_parco,
        latitudine: parseFloat(formData.latitudine),
        longitudine: parseFloat(formData.longitudine),
        capacita_max_kw: parseFloat(formData.capacita_max_kw),
      };

      if (impianto) {
        await api.updateImpianto(impianto.id, data);
      } else {
        await api.createImpianto(data);
      }

      onSuccess();
    } catch (err) {
      setError('Errore nel salvataggio dell\'impianto');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          {impianto ? 'Modifica Impianto' : 'Nuovo Impianto'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome Parco *
            </label>
            <input
              type="text"
              value={formData.nome_parco}
              onChange={(e) => setFormData({ ...formData, nome_parco: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Latitudine *
            </label>
            <input
              type="number"
              step="0.0001"
              value={formData.latitudine}
              onChange={(e) => setFormData({ ...formData, latitudine: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Longitudine *
            </label>
            <input
              type="number"
              step="0.0001"
              value={formData.longitudine}
              onChange={(e) => setFormData({ ...formData, longitudine: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Capacità Massima (kW) *
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.capacita_max_kw}
              onChange={(e) => setFormData({ ...formData, capacita_max_kw: e.target.value })}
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
              {loading ? 'Salvataggio...' : 'Salva'}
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
