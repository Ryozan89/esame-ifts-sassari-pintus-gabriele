// Direttiva Next.js per indicare che questo è un Client Component
// Necessario per utilizzare useState e gestire eventi del form
'use client';

// Importa hook React per gestire lo stato del form
import { useState } from 'react';
// Importa il client API per effettuare chiamate al backend
import { api } from '@/src/lib/api';

// Definisce l'interfaccia TypeScript per le props del componente
interface AddProduzioneFormProps {
  impiantoId: number;  // ID dell'impianto a cui associare la produzione
  onSuccess?: () => void;  // Callback opzionale eseguita dopo inserimento riuscito
}

// Componente form per inserire manualmente una nuova lettura di produzione
export default function AddProduzioneForm({ impiantoId, onSuccess }: AddProduzioneFormProps) {
  // Stato per gestire i dati del form
  // Inizializza la data con la data odierna in formato ISO (YYYY-MM-DD)
  const [formData, setFormData] = useState({
    data: new Date().toISOString().split('T')[0],  // Estrae solo la parte data (rimuove ore)
    kwh_prodotti: '',  // Stringa vuota per evitare warning di controlled input
    ore_funzionamento: '',
  });

  // Handler per la sottomissione del form
  const handleSubmit = async (e: React.FormEvent) => {
    // Previene il comportamento predefinito del form (reload della pagina)
    e.preventDefault();
    
    // Chiama l'API per creare una nuova registrazione di produzione
    await api.createProduzione({
      id_impianto: impiantoId,  // Associa all'impianto corrente
      data: formData.data,  // Data già in formato corretto
      kwh_prodotti: parseFloat(formData.kwh_prodotti),  // Converte stringa in numero float
      ore_funzionamento: parseFloat(formData.ore_funzionamento),
    });

    // Resetta il form ai valori iniziali dopo l'inserimento
    // La data rimane la data odierna, i campi numerici tornano vuoti
    setFormData({
      data: new Date().toISOString().split('T')[0],
      kwh_prodotti: '',
      ore_funzionamento: '',
    });

    // Esegue la callback onSuccess se definita
    // L'operatore ?. (optional chaining) previene errori se onSuccess è undefined
    onSuccess?.();
  };

  // Rendering del form
  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-bold text-solar-gray mb-4">Inserisci Lettura Manuale</h3>
      
      {/* Container con spaziatura verticale tra i campi */}
      <div className="space-y-4">
        {/* Campo input per la data */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
          <input
            type="date"  // Input HTML5 nativo per selezione data
            value={formData.data}  // Controlled input: valore legato allo stato
            // Aggiorna lo stato mantenendo gli altri campi invariati con spread operator
            onChange={(e) => setFormData({ ...formData, data: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            required  // Validazione HTML5: campo obbligatorio
          />
        </div>

        {/* Campo input per i kWh prodotti */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">kWh Prodotti</label>
          <input
            type="number"  // Input numerico con validazione HTML5
            step="0.01"  // Permette decimali con precisione di 2 cifre
            value={formData.kwh_prodotti}
            onChange={(e) => setFormData({ ...formData, kwh_prodotti: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        {/* Campo input per le ore di funzionamento */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ore Funzionamento</label>
          <input
            type="number"
            step="0.1"  // Permette decimali con precisione di 1 cifra
            value={formData.ore_funzionamento}
            onChange={(e) => setFormData({ ...formData, ore_funzionamento: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        {/* Pulsante di submit che invia il form */}
        {/* type="submit" attiva l'evento onSubmit del form */}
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
