// Direttiva Next.js per indicare che questo è un Client Component
// Necessario per utilizzare hooks React come useState e useEffect
'use client';

// Importa hooks React per gestire stato ed effetti collaterali
import { useEffect, useState } from 'react';
// Importa hook di Next.js per accedere ai parametri dinamici della route
import { useParams } from 'next/navigation';
// Importa API client e interfaccia TypeScript per l'entità Impianto
import { api, Impianto } from '@/src/lib/api';
// Importa componenti personalizzati per visualizzare lo storico e il form
import StoricoTable from '@/src/components/StoricoTable';
import ProduzioneForm from '@/src/components/ProduzioneForm';
// Importa Link di Next.js per la navigazione ottimizzata
import Link from 'next/link';

// Componente principale della pagina di dettaglio dell'impianto
export default function ImpiantoDetail() {
  // Estrae i parametri dalla route (es. /impianti/[id])
  const params = useParams();
  // Converte l'ID da stringa a numero intero
  const impiantoId = parseInt(params.id as string);
  
  // Stato per memorizzare i dati dell'impianto (null se non ancora caricato)
  const [impianto, setImpianto] = useState<Impianto | null>(null);
  // Stato per gestire il caricamento iniziale
  const [loading, setLoading] = useState(true);
  // Stato per memorizzare eventuali errori
  const [error, setError] = useState<string | null>(null);
  // Chiave per forzare il re-render della tabella storico quando si aggiunge una produzione
  const [refreshKey, setRefreshKey] = useState(0);

  // Effect che si esegue quando cambia l'ID dell'impianto
  useEffect(() => {
    // Valida che l'ID sia un numero valido
    if (isNaN(impiantoId)) {
      setError('ID impianto non valido');
      setLoading(false);
      return;
    }

    // Carica i dati dell'impianto
    loadImpianto();
  }, [impiantoId]); // Dipendenza: riesegue quando impiantoId cambia

  // Funzione asincrona per caricare i dati dell'impianto dall'API
  const loadImpianto = async () => {
    try {
      // Chiama l'API per ottenere i dettagli dell'impianto
      const data = await api.getImpianto(impiantoId);
      // Aggiorna lo stato con i dati ricevuti
      setImpianto(data);
    } catch (err) {
      // In caso di errore, mostra un messaggio
      setError('Impossibile caricare i dati dell\'impianto');
      console.error(err);
    } finally {
      // Imposta loading a false sia in caso di successo che errore
      setLoading(false);
    }
  };

  // Callback eseguita quando viene aggiunta una nuova produzione con successo
  const handleProduzioneSuccess = () => {
    // Incrementa refreshKey per forzare il re-render di StoricoTable
    // React rileva il cambio di key e ricrea il componente, ricaricando i dati
    setRefreshKey(prev => prev + 1);
  };

  // Stato di caricamento: mostra uno spinner/messaggio
  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-gray-500">Caricamento...</div>
      </main>
    );
  }

  // Stato di errore: mostra un messaggio di errore con link per tornare alla dashboard
  if (error || !impianto) {
    return (
      <main className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h1 className="text-2xl font-bold text-red-800">Errore</h1>
            <p className="text-red-600 mt-2">
              {error || 'Impossibile caricare i dati dell\'impianto'}
            </p>
            <Link href="/" className="text-blue-600 hover:text-blue-800 mt-4 inline-block">
              ← Torna alla Dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Rendering principale: mostra i dettagli dell'impianto
  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Link per tornare alla dashboard principale */}
        <Link 
          href="/" 
          className="text-blue-600 hover:text-blue-800 mb-4 inline-block font-medium"
        >
          ← Torna alla Dashboard
        </Link>

        {/* Card con le informazioni principali dell'impianto */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            {impianto.nome_parco}
          </h1>
          {/* Griglia responsive con 3 colonne su desktop, 1 su mobile */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
            <div>
              <p className="font-semibold text-gray-700">Capacità Massima</p>
              <p className="text-lg text-gray-900">{impianto.capacita_max_kw} kW</p>
            </div>
            <div>
              <p className="font-semibold text-gray-700">Latitudine</p>
              {/* toFixed(4) formatta a 4 decimali */}
              <p className="text-lg text-gray-900">{impianto.latitudine.toFixed(4)}</p>
            </div>
            <div>
              <p className="font-semibold text-gray-700">Longitudine</p>
              <p className="text-lg text-gray-900">{impianto.longitudine.toFixed(4)}</p>
            </div>
          </div>
        </div>

        {/* Form per inserire una nuova produzione */}
        {/* onSuccess viene chiamato dopo un inserimento riuscito */}
        <div className="mb-6">
          <ProduzioneForm 
            impiantoId={impiantoId} 
            onSuccess={handleProduzioneSuccess} 
          />
        </div>

        {/* Tabella con lo storico delle produzioni */}
        {/* La key cambia quando refreshKey viene incrementato, forzando il reload */}
        <StoricoTable key={refreshKey} impiantoId={impiantoId} />
      </div>
    </main>
  );
}
