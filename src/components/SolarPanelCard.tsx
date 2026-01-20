// Direttiva Next.js per indicare che questo è un Client Component
// Necessario per utilizzare hooks React (anche se qui useState non è più usato)
'use client';

// Importa hook React (useState importato ma non utilizzato nel codice finale)
import { useState } from 'react';
// Importa le interfacce TypeScript per i dati dell'impianto e le statistiche
import { Impianto, ProduzioneStats } from '@/src/lib/api';
// Importa Link di Next.js per la navigazione ottimizzata lato client
import Link from 'next/link';

// Definisce l'interfaccia TypeScript per le props del componente
interface SolarPanelCardProps {
  impianto: Impianto;  // Dati dell'impianto solare da visualizzare
  stats?: ProduzioneStats;  // Statistiche di produzione (opzionali, possono non essere disponibili)
  onEdit?: () => void;  // Callback opzionale per modificare l'impianto
  onDelete?: () => void;  // Callback opzionale per eliminare l'impianto
}

// Componente card per visualizzare un impianto solare con le sue statistiche
// Utilizzato nella griglia della dashboard principale
export default function SolarPanelCard({ impianto, stats, onEdit, onDelete }: SolarPanelCardProps) {
  // Calcola la percentuale di performance ratio
  // Se stats esiste e ha performance_ratio, moltiplica per 100 e formatta a 1 decimale
  // Altrimenti mostra 'N/A' (Not Available)
  const performancePercentage = stats?.performance_ratio 
    ? (stats.performance_ratio * 100).toFixed(1) 
    : 'N/A';

  // Rendering della card
  return (
    // Card con sfondo bianco, shadow, bordo sinistro giallo per identificare visivamente gli impianti solari
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
      {/* Titolo della card con il nome del parco solare */}
      <h3 className="text-xl font-bold text-gray-800 mb-2">
        {impianto.nome_parco}
      </h3>
      
      {/* Sezione con le informazioni principali dell'impianto */}
      <div className="space-y-2 text-sm text-gray-600">
        {/* Capacità massima dell'impianto */}
        <p>Capacità: <span className="font-semibold text-gray-900">{impianto.capacita_max_kw} kW</span></p>
        {/* Coordinate geografiche formattate a 4 decimali */}
        <p>Coordinate: {impianto.latitudine.toFixed(4)}, {impianto.longitudine.toFixed(4)}</p>
        
        {/* Sezione statistiche: mostrata solo se stats è definito */}
        {stats && (
          <>
            {/* Totale kWh prodotti in verde per evidenziare il dato positivo */}
            <p className="text-lg font-bold text-green-600 mt-4">
              Totale: {stats.totale_kwh.toFixed(2)} kWh
            </p>
            {/* Performance Ratio con colore dinamico basato sul valore */}
            <p>Performance Ratio: 
              <span className={`font-semibold ml-1 ${
                // Logica condizionale per il colore:
                // Verde se > 70% (buona performance), rosso altrimenti (problema potenziale)
                parseFloat(performancePercentage) > 70 ? 'text-green-600' : 'text-red-500'
              }`}>
                {performancePercentage}%
              </span>
            </p>
          </>
        )}
      </div>

      {/* Link per navigare alla pagina di dettaglio dell'impianto */}
      {/* Link di Next.js fornisce prefetch automatico e navigazione SPA */}
      <Link 
        href={`/impianti/${impianto.id}`}  // URL dinamico basato sull'ID
        className="mt-4 block text-sm text-green-600 hover:text-green-800 font-medium"
      >
        📊 Vedi Storico Dettagliato →
      </Link>

      {/* Pulsanti di azione condizionali: mostrati solo se entrambe le callback sono definite */}
      {/* Questo pattern permette di usare la card in contesti diversi (con o senza azioni) */}
      {onEdit && onDelete && (
        // Container flex con bordo superiore per separare visivamente le azioni
        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200">
          {/* Pulsante per modificare l'impianto */}
          <button
            onClick={onEdit}
            // flex-1 fa occupare metà larghezza disponibile a ciascun pulsante
            className="flex-1 text-sm bg-blue-500 text-white py-2 px-3 rounded hover:bg-blue-600 transition font-medium"
          >
            ✏️ Modifica
          </button>
          {/* Pulsante per eliminare l'impianto (rosso per indicare azione distruttiva) */}
          <button
            onClick={onDelete}
            className="flex-1 text-sm bg-red-500 text-white py-2 px-3 rounded hover:bg-red-600 transition font-medium"
          >
            🗑️ Elimina
          </button>
        </div>
      )}
    </div>
  );
}
