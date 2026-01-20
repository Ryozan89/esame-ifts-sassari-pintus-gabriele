'use client';

import { useState } from 'react';
import { api } from '@/src/lib/api';

interface AddProduzioneFormProps {
  impiantoId: number;
  onSuccess?: () => void;
}

export default function AddProduzioneForm({ impiantoId, onSuccess }: AddProduzioneFormProps) {
  const [formData, setFormData] = useState({
    data: new Date().toISOString().split('T')[0],
    kwh_prodotti: '',
    ore_funzionamento: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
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

    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-bold text-solar-gray mb-4">Inserisci Lettura Manuale</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
          <input
            type="date"
            value={formData.data}
            onChange={(e) => setFormData({ ...formData, data: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">kWh Prodotti</label>
          <input
            type="number"
            step="0.01"
            value={formData.kwh_prodotti}
            onChange={(e) => setFormData({ ...formData, kwh_prodotti: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ore Funzionamento</label>
          <input
            type="number"
            step="0.1"
            value={formData.ore_funzionamento}
            onChange={(e) => setFormData({ ...formData, ore_funzionamento: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-solar-yellow text-white font-semibold py-2 px-4 rounded-md hover:bg-yellow-600 transition"
        >
          Aggiungi Produzione
        </button>
      </div>
    </form>
  );
}
