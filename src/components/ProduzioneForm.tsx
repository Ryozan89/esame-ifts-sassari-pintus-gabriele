// Direttiva Next.js per indicare che questo è un Client Component
// Necessario per utilizzare useState e gestire interattività
'use client';

// Importa hook React per gestire lo stato del form
import { useState } from 'react';
// Importa il client API per effettuare chiamate al backend
import { api } from '@/src/lib/api';

// Definisce l'interfaccia TypeScript per le props del componente
interface ProduzioneFormProps {
  impiantoId: number;  // ID dell'impianto a cui associare la nuova produzione
  onSuccess: () => void;  // Callback obbligatoria eseguita dopo inserimento riuscito
  onCancel?: () => void;  // Callback opzionale per annullare (usata quando il form è in un modal)
}

// Componente form per inserire manualmente una nuova lettura di produzione
// Variante di AddProduzioneForm con gestione errori e pulsante annulla opzionale
export default function ProduzioneForm({ impiantoId, onSuccess, onCancel }: ProduzioneFormProps) {
  // Stato per gestire i dati del form
  // Inizializza la data con oggi in formato ISO (YYYY-MM-DD)
  const [formData, setFormData] = useState({
    data: new Date().toISOString().split('T')[0],  // split('T')[0] estrae solo la parte data
    kwh_prodotti: '',  // Stringa vuota per controlled input
    ore_funzionamento: '',
  });
  // Stato per gestire il caricamento durante il salvataggio
  const [loading, setLoading] = useState(false);
  // Stato per memorizzare eventuali errori
  const [error, setError] = useState<string | null>(null);

  // Handler per la sottomissione del form
  const handleSubmit = async (e: React.FormEvent) => {
    // Previene il reload della pagina al submit
    e.preventDefault();
    // Imposta lo stato di caricamento
    setLoading(true);
    // Resetta eventuali errori precedenti
    setError(null);

    try {
      // Chiama l'API per creare una nuova registrazione di produzione
      await api.createProduzione({
        id_impianto: impiantoId,  // Associa all'impianto corrente
        data: formData.data,  // Data già in formato corretto
        kwh_prodotti: parseFloat(formData.kwh_prodotti),  // Converte stringa in float
        ore_funzionamento: parseFloat(formData.ore_funzionamento),
      });

      // Reset del form dopo inserimento riuscito
      // La data torna alla data odierna, i campi numerici si svuotano
      setFormData({
        data: new Date().toISOString().split('T')[0],
        kwh_prodotti: '',
        ore_funzionamento: '',
      });

      // Esegue la callback per notificare il componente padre del successo
      // Tipicamente utilizzata per ricaricare la tabella storico
      onSuccess();
    } catch (err) {
      // In caso di errore, mostra un messaggio e mantiene i dati nel form
      setError('Errore nell\'inserimento della produzione');
      console.error(err);
    } finally {
      // Resetta lo stato di caricamento sia in caso di successo che errore
      setLoading(false);
    }
  };

  // Rendering del form
  return (
    // Card con sfondo bianco, bordi arrotondati e shadow
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Inserisci Lettura Manuale</h3>

      {/* Form con spaziatura verticale tra i campi */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Campo input per la data */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Data *</label>
          <input
            type="date"  // Input HTML5 nativo per selezione data con calendario
            value={formData.data}  // Controlled input legato allo stato
            // Spread operator mantiene gli altri campi invariati durante l'update
            onChange={(e) => setFormData({ ...formData, data: e.target.value })}
            // focus:ring evidenzia il campo attivo per migliore UX
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            required  // Validazione HTML5: campo obbligatorio
          />
        </div>

        {/* Campo input per i kWh prodotti */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            kWh Prodotti *
          </label>
          <input
            type="number"
            step="0.01"  // Permette decimali con precisione di 2 cifre
            value={formData.kwh_prodotti}
            onChange={(e) => setFormData({ ...formData, kwh_prodotti: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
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
            step="0.1"  // Permette decimali con precisione di 1 cifra
            value={formData.ore_funzionamento}
            onChange={(e) => setFormData({ ...formData, ore_funzionamento: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* Messaggio di errore condizionale: mostrato solo se error ha un valore */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
            {error}
          </div>
        )}

        {/* Container per i pulsanti di azione */}
        <div className="flex gap-3">
          {/* Pulsante submit per salvare la produzione */}
          <button
            type="submit"
            disabled={loading}  // Disabilita durante il caricamento per evitare doppi submit
            // Colore verde per azione positiva (aggiunta), disabled:bg-gray-400 per stato disabilitato
            className="flex-1 bg-green-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 transition"
          >
            {/* Testo dinamico basato sullo stato di caricamento */}
            {loading ? 'Salvataggio...' : 'Aggiungi Produzione'}
          </button>
          {/* Pulsante annulla condizionale: mostrato solo se la callback onCancel è definita */}
          {/* Utile quando il form è usato in un modal che può essere chiuso */}
          {onCancel && (
            <button
              type="button"  // type="button" previene il submit del form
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
