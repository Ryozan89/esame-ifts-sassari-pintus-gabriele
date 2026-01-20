// Direttiva Next.js per indicare che questo è un Client Component
// Permette l'uso di hooks React e interattività lato client
'use client';

// Importa hooks React per gestire stato ed effetti collaterali
import { useEffect, useState } from 'react';
// Importa il client API e le interfacce TypeScript per i dati
import { api, Impianto, ProduzioneStats } from '@/src/lib/api';
// Importa componenti personalizzati per visualizzare le card degli impianti e il form
import SolarPanelCard from '@/src/components/SolarPanelCard';
import ImpiantoForm from '@/src/components/ImpiantoForm';

// Componente principale della homepage/dashboard
export default function Home() {
  // Stato per memorizzare la lista di tutti gli impianti
  const [impianti, setImpianti] = useState<Impianto[]>([]);
  // Stato per memorizzare le statistiche di produzione per ogni impianto
  const [stats, setStats] = useState<ProduzioneStats[]>([]);
  // Stato per gestire il caricamento iniziale dei dati
  const [loading, setLoading] = useState(true);
  // Stato per controllare la visibilità del modal/form di creazione/modifica
  const [showForm, setShowForm] = useState(false);
  // Stato per memorizzare l'impianto in fase di modifica (undefined = creazione nuova)
  const [editingImpianto, setEditingImpianto] = useState<Impianto | undefined>();

  // Funzione asincrona per caricare impianti e statistiche dall'API
  const loadData = async () => {
    try {
      // Promise.all esegue entrambe le chiamate API in parallelo per ottimizzare i tempi
      const [impiantiData, statsData] = await Promise.all([
        api.getImpianti(),  // Carica tutti gli impianti
        api.getStats(),     // Carica le statistiche aggregate
      ]);
      // Aggiorna gli stati con i dati ricevuti
      setImpianti(impiantiData);
      setStats(statsData);
    } catch (error) {
      // Log degli errori nella console (in produzione si potrebbe mostrare un toast)
      console.error('Errore caricamento dati:', error);
    } finally {
      // Imposta loading a false sia in caso di successo che errore
      setLoading(false);
    }
  };

  // Effect che si esegue solo al mount del componente (array dipendenze vuoto)
  // Carica i dati iniziali all'apertura della pagina
  useEffect(() => {
    loadData();
  }, []);

  // Handler per eliminare un impianto
  const handleDelete = async (id: number) => {
    // Chiede conferma prima di procedere con l'eliminazione
    if (!confirm('Sei sicuro di voler eliminare questo impianto?')) return;
    
    try {
      // Chiama l'API per eliminare l'impianto
      await api.deleteImpianto(id);
      // Ricarica i dati per aggiornare la lista
      await loadData();
    } catch (error) {
      // Mostra un alert in caso di errore (in produzione usare toast/notification)
      alert('Errore nell\'eliminazione dell\'impianto');
    }
  };

  // Handler per avviare la modifica di un impianto
  const handleEdit = (impianto: Impianto) => {
    // Imposta l'impianto da modificare
    setEditingImpianto(impianto);
    // Mostra il form in modalità modifica
    setShowForm(true);
  };

  // Callback eseguita dopo il salvataggio riuscito del form (creazione o modifica)
  const handleFormSuccess = async () => {
    // Nasconde il form
    setShowForm(false);
    // Resetta l'impianto in modifica
    setEditingImpianto(undefined);
    // Ricarica i dati per mostrare le modifiche/nuovi impianti
    await loadData();
  };

  // Stato di caricamento: mostra un messaggio centrato
  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-gray-500">Caricamento...</div>
      </main>
    );
  }

  // Rendering principale della dashboard
  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header con titolo e pulsante per aggiungere nuovo impianto */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">
            SolarTech Monitor Dashboard
          </h1>
          {/* Pulsante che apre il form in modalità creazione (editingImpianto = undefined) */}
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-md hover:bg-blue-700 transition"
          >
            + Nuovo Impianto
          </button>
        </div>

        {/* Griglia responsive delle card degli impianti */}
        {/* 1 colonna su mobile, 2 su tablet, 3 su desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Itera su tutti gli impianti e crea una card per ognuno */}
          {impianti.map((impianto) => {
            // Trova le statistiche corrispondenti all'impianto corrente
            const impiantoStats = stats.find(s => s.id_impianto === impianto.id);
            return (
              <SolarPanelCard 
                key={impianto.id}  // Key univoca per ottimizzare il rendering React
                impianto={impianto}  // Passa i dati dell'impianto
                stats={impiantoStats}  // Passa le statistiche (può essere undefined)
                onEdit={() => handleEdit(impianto)}  // Callback per modifica
                onDelete={() => handleDelete(impianto.id)}  // Callback per eliminazione
              />
            );
          })}
        </div>

        {/* Modal/Form condizionale: mostrato solo quando showForm è true */}
        {/* Se editingImpianto è definito, il form è in modalità modifica */}
        {/* Altrimenti è in modalità creazione */}
        {showForm && (
          <ImpiantoForm
            impianto={editingImpianto}  // undefined = nuovo, object = modifica
            onSuccess={handleFormSuccess}  // Callback per salvataggio riuscito
            onCancel={() => {
              // Callback per chiusura form senza salvare
              setShowForm(false);
              setEditingImpianto(undefined);
            }}
          />
        )}
      </div>
    </main>
  );
}
