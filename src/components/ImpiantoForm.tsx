// Direttiva Next.js per indicare che questo è un Client Component
// Necessario per utilizzare hooks React e gestire l'interattività
'use client';

// Importa hook React per gestire lo stato del form
import { useState } from 'react';
// Importa il client API e l'interfaccia TypeScript per Impianto
import { api, Impianto } from '@/src/lib/api';

// Definisce l'interfaccia TypeScript per le props del componente
interface ImpiantoFormProps {
  impianto?: Impianto;  // Opzionale: se presente = modalità modifica, se undefined = modalità creazione
  onSuccess: () => void;  // Callback eseguita dopo salvataggio riuscito
  onCancel: () => void;  // Callback eseguita quando si annulla l'operazione
}

// Componente modal form per creare o modificare un impianto solare
// Funziona in modalità duale: creazione (impianto = undefined) o modifica (impianto definito)
export default function ImpiantoForm({ impianto, onSuccess, onCancel }: ImpiantoFormProps) {
  // Stato per gestire i dati del form
  // Utilizza optional chaining (?.) e nullish coalescing (||) per gestire valori undefined
  // Se impianto esiste, inizializza con i suoi valori, altrimenti stringhe vuote
  const [formData, setFormData] = useState({
    nome_parco: impianto?.nome_parco || '',
    // Converte numeri in stringhe per controlled inputs, gestendo anche undefined
    latitudine: impianto?.latitudine?.toString() || '',
    longitudine: impianto?.longitudine?.toString() || '',
    capacita_max_kw: impianto?.capacita_max_kw?.toString() || '',
  });
  // Stato per gestire il caricamento durante il salvataggio
  const [loading, setLoading] = useState(false);
  // Stato per memorizzare eventuali errori
  const [error, setError] = useState<string | null>(null);

  // Handler per la sottomissione del form
  const handleSubmit = async (e: React.FormEvent) => {
    // Previene il comportamento predefinito (reload della pagina)
    e.preventDefault();
    // Imposta lo stato di caricamento
    setLoading(true);
    // Resetta eventuali errori precedenti
    setError(null);

    try {
      // Prepara l'oggetto dati convertendo le stringhe in numeri
      const data = {
        nome_parco: formData.nome_parco,
        latitudine: parseFloat(formData.latitudine),  // Converte stringa in float
        longitudine: parseFloat(formData.longitudine),
        capacita_max_kw: parseFloat(formData.capacita_max_kw),
      };

      // Logica condizionale: determina se è una modifica o creazione
      if (impianto) {
        // Se impianto esiste, esegue update (PUT)
        await api.updateImpianto(impianto.id, data);
      } else {
        // Se impianto è undefined, crea nuovo (POST)
        await api.createImpianto(data);
      }

      // Se successo, chiama la callback per chiudere il modal e aggiornare i dati
      onSuccess();
    } catch (err) {
      // In caso di errore, mostra un messaggio
      setError('Errore nel salvataggio dell\'impianto');
      console.error(err);
    } finally {
      // Resetta lo stato di caricamento sia in caso di successo che errore
      setLoading(false);
    }
  };

  // Rendering del modal form
  return (
    // Overlay scuro a schermo intero con z-index alto per stare sopra altri elementi
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      {/* Card centrale del modal con larghezza massima e shadow */}
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        {/* Titolo dinamico basato sulla modalità (creazione vs modifica) */}
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          {impianto ? 'Modifica Impianto' : 'Nuovo Impianto'}
        </h2>

        {/* Form con spaziatura verticale tra i campi */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Campo input per il nome del parco */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome Parco *
            </label>
            <input
              type="text"  // Input testuale semplice
              value={formData.nome_parco}
              // Spread operator mantiene gli altri campi invariati durante l'update
              onChange={(e) => setFormData({ ...formData, nome_parco: e.target.value })}
              // focus:ring evidenzia il campo attivo per migliorare l'accessibilità
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required  // Validazione HTML5: campo obbligatorio
            />
          </div>

          {/* Campo input per la latitudine */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Latitudine *
            </label>
            <input
              type="number"
              step="0.0001"  // Precisione a 4 decimali per coordinate geografiche accurate
              value={formData.latitudine}
              onChange={(e) => setFormData({ ...formData, latitudine: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {/* Campo input per la longitudine */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Longitudine *
            </label>
            <input
              type="number"
              step="0.0001"  // Stessa precisione della latitudine
              value={formData.longitudine}
              onChange={(e) => setFormData({ ...formData, longitudine: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {/* Campo input per la capacità massima */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Capacità Massima (kW) *
            </label>
            <input
              type="number"
              step="0.01"  // Precisione a 2 decimali per valori di potenza
              value={formData.capacita_max_kw}
              onChange={(e) => setFormData({ ...formData, capacita_max_kw: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {/* Messaggio di errore condizionale: mostrato solo se error ha un valore */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Container per i pulsanti di azione con gap per la spaziatura */}
          <div className="flex gap-3 pt-4">
            {/* Pulsante submit per salvare */}
            <button
              type="submit"
              disabled={loading}  // Disabilita durante il caricamento per evitare doppi submit
              // disabled:bg-gray-400 applica stile grigio quando disabilitato
              className="flex-1 bg-blue-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {/* Testo dinamico basato sullo stato di caricamento */}
              {loading ? 'Salvataggio...' : 'Salva'}
            </button>
            {/* Pulsante per annullare e chiudere il modal */}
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
