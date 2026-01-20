// Direttiva Next.js per indicare che questo è un Client Component
// Necessario per utilizzare hooks e gestire interattività
'use client';

// Importa hook React per gestire lo stato del form
import { useState } from 'react';
// Importa il client API e l'interfaccia TypeScript per Produzione
import { api, Produzione } from '@/src/lib/api';

// Definisce l'interfaccia TypeScript per le props del componente
interface EditProduzioneFormProps {
  produzione: Produzione;  // Oggetto produzione da modificare (con tutti i dati esistenti)
  onSuccess: () => void;  // Callback eseguita dopo aggiornamento riuscito
  onCancel: () => void;  // Callback eseguita quando si annulla la modifica
}

// Componente modal form per modificare una registrazione di produzione esistente
export default function EditProduzioneForm({ produzione, onSuccess, onCancel }: EditProduzioneFormProps) {
  // Stato per gestire i dati del form, inizializzato con i valori esistenti
  const [formData, setFormData] = useState({
    // split('T')[0] estrae solo la parte data da un datetime ISO (rimuove ore e timezone)
    data: produzione.data.split('T')[0],
    // Converte i numeri in stringhe per controlled inputs
    kwh_prodotti: produzione.kwh_prodotti.toString(),
    ore_funzionamento: produzione.ore_funzionamento.toString(),
  });
  // Stato per gestire il caricamento durante il salvataggio
  const [loading, setLoading] = useState(false);
  // Stato per memorizzare eventuali errori durante l'aggiornamento
  const [error, setError] = useState<string | null>(null);

  // Handler per la sottomissione del form
  const handleSubmit = async (e: React.FormEvent) => {
    // Previene il reload della pagina
    e.preventDefault();
    // Imposta lo stato di caricamento
    setLoading(true);
    // Resetta eventuali errori precedenti
    setError(null);

    try {
      // Chiama l'API per aggiornare la produzione esistente
      await api.updateProduzione(produzione.id, {
        id_impianto: produzione.id_impianto,  // Mantiene l'associazione all'impianto
        data: formData.data,  // Data modificata
        kwh_prodotti: parseFloat(formData.kwh_prodotti),  // Converte stringa in float
        ore_funzionamento: parseFloat(formData.ore_funzionamento),
      });

      // Se successo, chiama la callback per chiudere il modal e aggiornare la lista
      onSuccess();
    } catch (err) {
      // In caso di errore, mostra un messaggio
      setError('Errore nell\'aggiornamento della produzione');
      console.error(err);
    } finally {
      // Resetta lo stato di caricamento sia in caso di successo che errore
      setLoading(false);
    }
  };

  // Rendering del modal form
  return (
    // Overlay scuro a schermo intero con z-index elevato per stare sopra tutto
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      {/* Card centrale del modal con larghezza massima e shadow */}
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Modifica Produzione
        </h2>

        {/* Form con spaziatura verticale tra i campi */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Campo input per la data */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data *</label>
            <input
              type="date"
              value={formData.data}
              onChange={(e) => setFormData({ ...formData, data: e.target.value })}
              // focus:ring e focus:border migliorano l'accessibilità evidenziando il campo attivo
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {/* Campo input per i kWh prodotti */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              kWh Prodotti *
            </label>
            <input
              type="number"
              step="0.01"  // Precisione decimale a 2 cifre
              value={formData.kwh_prodotti}
              onChange={(e) => setFormData({ ...formData, kwh_prodotti: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {/* Campo input per le ore di funzionamento */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ore Funzionamento *
            </label>
            <input
              type="number"
              step="0.1"  // Precisione decimale a 1 cifra
              value={formData.ore_funzionamento}
              onChange={(e) => setFormData({ ...formData, ore_funzionamento: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {/* Messaggio di errore condizionale: mostrato solo se error è definito */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Container per i pulsanti di azione con gap per la spaziatura */}
          <div className="flex gap-3 pt-4">
            {/* Pulsante submit per salvare le modifiche */}
            <button
              type="submit"
              disabled={loading}  // Disabilita il pulsante durante il caricamento
              // disabled:bg-gray-400 cambia lo stile quando il pulsante è disabilitato
              className="flex-1 bg-blue-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {/* Testo dinamico basato sullo stato di caricamento */}
              {loading ? 'Salvataggio...' : 'Salva Modifiche'}
            </button>
            {/* Pulsante per annullare la modifica e chiudere il modal */}
            <button
              type="button"  // type="button" previene il submit del form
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
