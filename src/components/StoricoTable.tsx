// Direttiva Next.js per indicare che questo è un Client Component
'use client';

// Importa hooks React per gestire stato ed effetti collaterali
import { useState, useEffect } from 'react';
// Importa il client API e le interfacce TypeScript necessarie
import { api, StoricoDettagliato, Produzione } from '@/src/lib/api';
// Importa il componente modal per modificare una produzione
import EditProduzioneForm from './EditProduzioneForm';

// Definisce l'interfaccia TypeScript per le props del componente
interface StoricoTableProps {
  impiantoId: number;  // ID dell'impianto di cui visualizzare lo storico
}

// Componente tabella per visualizzare lo storico completo delle produzioni
// Include dati meteo, statistiche aggregate e sistema di diagnostica
export default function StoricoTable({ impiantoId }: StoricoTableProps) {
  // Stato per memorizzare i dati dello storico (include nome impianto e array di produzioni)
  const [storico, setStorico] = useState<StoricoDettagliato | null>(null);
  // Stato per gestire il caricamento iniziale
  const [loading, setLoading] = useState(true);
  // Stato per il numero di record da visualizzare (10, 30, o 100)
  const [limite, setLimite] = useState(30);
  // Stato per memorizzare la produzione in fase di modifica (null = nessuna modifica attiva)
  const [editingProduzione, setEditingProduzione] = useState<Produzione | null>(null);

  // Effect che si riesegue quando cambiano impiantoId o limite
  // Ricarica i dati ogni volta che l'utente cambia filtro o navigazione
  useEffect(() => {
    loadStorico();
  }, [impiantoId, limite]);

  // Funzione asincrona per caricare lo storico dall'API
  const loadStorico = async () => {
    setLoading(true);
    try {
      // Chiama l'API che combina dati di produzione e meteo
      const data = await api.getStorico(impiantoId, limite);
      setStorico(data);
    } catch (error) {
      console.error('Errore caricamento storico:', error);
    } finally {
      setLoading(false);
    }
  };

  // Funzione di diagnostica che determina lo stato dell'impianto
  // Analizza performance ratio e irraggiamento per rilevare anomalie
  const getStatoImpianto = (performance: number, irraggiamento: number | null) => {
    // Se non ci sono dati meteo, stato indeterminato
    if (!irraggiamento) return { label: 'N/A', color: 'text-gray-500' };
    
    // L'irraggiamento è espresso in MJ/m² (megajoule per metro quadro)
    // Rappresenta l'energia solare totale ricevuta durante la giornata
    // Valori tipici per l'Italia:
    // - Giornata molto soleggiata estiva: > 25 MJ/m²
    // - Giornata normale: 15-25 MJ/m²
    // - Giornata nuvolosa: < 15 MJ/m²
    
    // ALERT CRITICO: Irraggiamento alto ma performance bassa = possibile guasto
    if (irraggiamento > 20 && performance < 0.5) {
      return { label: '⚠️ Possibile Guasto', color: 'text-red-600 font-bold' };
    }
    // Giornata nuvolosa: produzione bassa è normale
    if (irraggiamento < 15) {
      return { label: '☁️ Nuvoloso', color: 'text-gray-600' };
    }
    // Performance ottimale: impianto funziona bene
    if (performance > 0.7) {
      return { label: '✅ Ottimale', color: 'text-green-600' };
    }
    // Default: funzionamento normale
    return { label: '⚡ Normale', color: 'text-blue-600' };
  };

  // Handler per eliminare una produzione
  const handleDelete = async (id: number) => {
    // Richiede conferma prima dell'eliminazione
    if (!confirm('Sei sicuro di voler eliminare questa produzione?')) return;
    
    try {
      await api.deleteProduzione(id);
      // Ricarica lo storico per aggiornare la visualizzazione
      loadStorico();
    } catch (error) {
      alert('Errore nell\'eliminazione della produzione');
    }
  };

  // Handler per avviare la modifica di una produzione
  // Prepara l'oggetto Produzione e apre il modal di editing
  const handleEdit = (entry: any) => {
    setEditingProduzione({
      id: entry.id,
      id_impianto: impiantoId,
      data: entry.data,
      kwh_prodotti: entry.kwh_prodotti,
      ore_funzionamento: entry.ore_funzionamento,
    });
  };

  // Stato di caricamento: mostra un messaggio centrato
  if (loading) {
    return <div className="text-center py-8 text-gray-500">Caricamento storico...</div>;
  }

  // Stato vuoto: nessun dato disponibile per l'impianto
  if (!storico || storico.storico.length === 0) {
    return <div className="text-center py-8 text-gray-500">Nessun dato disponibile</div>;
  }

  // Rendering principale della tabella
  return (
    <>
      {/* Card contenitore principale */}
      <div className="bg-white rounded-lg shadow-md p-6">
        {/* Header con titolo e pulsanti filtro */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">
            Storico: {storico.nome_parco}
          </h2>
          {/* Gruppo pulsanti per selezionare il limite di record */}
          <div className="flex gap-2">
            <button
              onClick={() => setLimite(10)}
              // Stile dinamico: blu se selezionato, grigio altrimenti
              className={`px-3 py-1 rounded text-sm transition ${limite === 10 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Ultimi 10
            </button>
            <button
              onClick={() => setLimite(30)}
              className={`px-3 py-1 rounded text-sm transition ${limite === 30 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Ultimi 30
            </button>
            <button
              onClick={() => setLimite(100)}
              className={`px-3 py-1 rounded text-sm transition ${limite === 100 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Tutti
            </button>
          </div>
        </div>

        {/* Container con overflow orizzontale per responsività su mobile */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            {/* Header della tabella */}
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Produzione (kWh)
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ore Funz.
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Performance %
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Irraggiamento (MJ/m²)
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stato
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Azioni
                </th>
              </tr>
            </thead>
            {/* Body della tabella */}
            <tbody className="bg-white divide-y divide-gray-200">
              {/* Itera su ogni record di produzione */}
              {storico.storico.map((entry, index) => {
                // Converte performance ratio in percentuale
                const performancePerc = (entry.performance_ratio * 100).toFixed(1);
                // Determina lo stato diagnostico dell'impianto per questa giornata
                const stato = getStatoImpianto(entry.performance_ratio, entry.irraggiamento);
                
                return (
                  // Riga con hover effect per migliorare l'interattività
                  <tr key={index} className="hover:bg-gray-50 transition">
                    {/* Data formattata in italiano */}
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                      {new Date(entry.data).toLocaleDateString('it-IT')}
                    </td>
                    {/* kWh prodotti in verde (valore positivo) */}
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-green-600">
                      {entry.kwh_prodotti.toFixed(2)}
                    </td>
                    {/* Ore di funzionamento */}
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                      {entry.ore_funzionamento.toFixed(1)}
                    </td>
                    {/* Performance con colore dinamico (verde > 70%, rosso altrimenti) */}
                    <td className="px-4 py-3 whitespace-nowrap text-sm">
                      <span className={`font-semibold ${parseFloat(performancePerc) > 70 ? 'text-green-600' : 'text-red-500'}`}>
                        {performancePerc}%
                      </span>
                    </td>
                    {/* Irraggiamento solare (può essere N/A se non disponibile) */}
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-blue-600 font-medium">
                      {entry.irraggiamento ? entry.irraggiamento.toFixed(2) : 'N/A'}
                    </td>
                    {/* Stato diagnostico con colore dinamico */}
                    <td className={`px-4 py-3 whitespace-nowrap text-sm ${stato.color}`}>
                      {stato.label}
                    </td>
                    {/* Pulsanti di azione (modifica ed elimina) */}
                    <td className="px-4 py-3 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(entry)}
                          className="text-blue-600 hover:text-blue-800 font-medium text-base"
                          title="Modifica"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDelete(entry.id)}
                          className="text-red-600 hover:text-red-800 font-medium text-base"
                          title="Elimina"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Sezione statistiche sommario con 4 card colorate */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
          {/* Card 1: Produzione Totale */}
          <div className="bg-green-50 rounded p-3">
            <p className="text-xs text-gray-600 mb-1">Produzione Totale</p>
            <p className="text-lg font-bold text-green-600">
              {/* Somma tutti i kWh prodotti usando reduce */}
              {storico.storico.reduce((sum, entry) => sum + entry.kwh_prodotti, 0).toFixed(2)} kWh
            </p>
          </div>
          {/* Card 2: Media Giornaliera */}
          <div className="bg-blue-50 rounded p-3">
            <p className="text-xs text-gray-600 mb-1">Media Giornaliera</p>
            <p className="text-lg font-bold text-blue-600">
              {/* Calcola la media dividendo il totale per il numero di giorni */}
              {(storico.storico.reduce((sum, entry) => sum + entry.kwh_prodotti, 0) / storico.storico.length).toFixed(2)} kWh
            </p>
          </div>
          {/* Card 3: Performance Media */}
          <div className="bg-yellow-50 rounded p-3">
            <p className="text-xs text-gray-600 mb-1">Performance Media</p>
            <p className="text-lg font-bold text-yellow-600">
              {/* Media del performance ratio convertita in percentuale */}
              {(storico.storico.reduce((sum, entry) => sum + entry.performance_ratio, 0) / storico.storico.length * 100).toFixed(1)}%
            </p>
          </div>
          {/* Card 4: Irraggiamento Medio */}
          <div className="bg-purple-50 rounded p-3">
            <p className="text-xs text-gray-600 mb-1">Irraggiamento Medio</p>
            <p className="text-lg font-bold text-purple-600">
              {/* Calcola la media solo per i record che hanno dati di irraggiamento */}
              {storico.storico.filter(e => e.irraggiamento).length > 0
                ? (storico.storico.reduce((sum, entry) => sum + (entry.irraggiamento || 0), 0) / 
                   storico.storico.filter(e => e.irraggiamento).length).toFixed(2)
                : 'N/A'} MJ/m²
            </p>
          </div>
        </div>

        {/* Legenda esplicativa degli stati */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs font-semibold text-gray-700 mb-2">Legenda Stati:</p>
          {/* Griglia responsive con spiegazione degli indicatori */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
            <div><span className="text-green-600 font-semibold">✅ Ottimale:</span> Performance &gt; 70%</div>
            <div><span className="text-blue-600 font-semibold">⚡ Normale:</span> Performance media</div>
            <div><span className="text-gray-600 font-semibold">☁️ Nuvoloso:</span> Irraggiamento &lt; 15 MJ/m²</div>
            <div><span className="text-red-600 font-semibold">⚠️ Guasto:</span> Alta radiazione (&gt;20 MJ/m²), bassa produzione</div>
          </div>
        </div>
      </div>

      {/* Modal per editing condizionale: mostrato solo quando editingProduzione è definito */}
      {editingProduzione && (
        <EditProduzioneForm
          produzione={editingProduzione}
          onSuccess={() => {
            // Dopo salvataggio riuscito: chiude il modal e ricarica i dati
            setEditingProduzione(null);
            loadStorico();
          }}
          onCancel={() => setEditingProduzione(null)}  // Chiude il modal senza salvare
        />
      )}
    </>
  );
}
