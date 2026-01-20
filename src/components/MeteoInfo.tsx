// Direttiva Next.js per indicare che questo è un Client Component
// Necessario per utilizzare hooks React come useState e useEffect
'use client';

// Importa hooks React per gestire stato ed effetti collaterali
import { useState, useEffect } from 'react';
// Importa il client API per effettuare chiamate al backend
import { api } from '@/src/lib/api';

// Definisce l'interfaccia TypeScript per le props del componente
interface MeteoInfoProps {
  impiantoId: number;  // ID dell'impianto per cui recuperare i dati meteo
  latitudine: number;  // Latitudine dell'impianto (attualmente non utilizzata, API usa già coordinate)
  longitudine: number;  // Longitudine dell'impianto (attualmente non utilizzata)
}

// Definisce l'interfaccia per i dati meteo da visualizzare
interface MeteoData {
  shortwave_radiation: number;  // Radiazione solare a onde corte in W/m²
  date: string;  // Data della rilevazione meteo
}

// Componente per visualizzare informazioni meteorologiche on-demand
// Permette all'utente di recuperare i dati meteo con un click
export default function MeteoInfo({ impiantoId, latitudine, longitudine }: MeteoInfoProps) {
  // Stato per memorizzare i dati meteo recuperati (null = non ancora caricati)
  const [meteoData, setMeteoData] = useState<MeteoData | null>(null);
  // Stato per gestire il caricamento durante la chiamata API
  const [loading, setLoading] = useState(false);
  // Stato per memorizzare eventuali errori
  const [error, setError] = useState<string | null>(null);

  // Funzione asincrona per recuperare i dati meteo dall'API
  const fetchMeteo = async () => {
    // Imposta lo stato di caricamento
    setLoading(true);
    // Resetta eventuali errori precedenti
    setError(null);
    try {
      // Chiama l'API backend che a sua volta chiama Open-Meteo
      const data = await api.getMeteoData(impiantoId);
      // Verifica che la risposta contenga i dati attesi
      // Open-Meteo restituisce array di valori giornalieri in data.daily
      if (data.daily && data.daily.shortwave_radiation_sum) {
        // Estrae il primo elemento (oggi/prossimo giorno) dagli array
        setMeteoData({
          shortwave_radiation: data.daily.shortwave_radiation_sum[0],  // Primo valore di irraggiamento
          date: data.daily.time[0],  // Prima data nell'array
        });
      }
    } catch (err) {
      // In caso di errore, mostra un messaggio
      setError('Errore nel caricamento dati meteo');
      console.error(err);
    } finally {
      // Resetta lo stato di caricamento sia in caso di successo che errore
      setLoading(false);
    }
  };

  // Rendering del componente
  return (
    // Sezione separata visivamente con bordo superiore
    <div className="mt-4 pt-4 border-t border-gray-200">
      {/* Pulsante per attivare manualmente il caricamento dei dati meteo */}
      {/* Pattern "lazy loading": i dati non vengono caricati automaticamente */}
      <button
        onClick={fetchMeteo}
        disabled={loading}  // Disabilita durante il caricamento per evitare chiamate multiple
        // disabled:bg-gray-400 applica stile grigio quando disabilitato
        className="text-sm bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 disabled:bg-gray-400 transition"
      >
        {/* Testo dinamico basato sullo stato di caricamento */}
        {loading ? 'Caricamento...' : 'Verifica Meteo'}
      </button>

      {/* Messaggio di errore condizionale: mostrato solo se error ha un valore */}
      {error && (
        <p className="text-sm text-red-500 mt-2">{error}</p>
      )}

      {/* Visualizzazione dati meteo condizionale: mostrata solo dopo caricamento riuscito */}
      {meteoData && (
        <div className="mt-3 text-sm">
          <p className="font-semibold text-gray-700">Irraggiamento Solare:</p>
          {/* Formatta il valore a 2 decimali per leggibilità */}
          <p className="text-blue-600 font-bold">{meteoData.shortwave_radiation.toFixed(2)} W/m²</p>
          {/* Mostra la data di riferimento della rilevazione con testo più piccolo */}
          <p className="text-xs text-gray-500">Data: {meteoData.date}</p>
        </div>
      )}
    </div>
  );
}
