// Direttiva Next.js per indicare che questo è un Client Component
'use client';

// Definisce l'interfaccia TypeScript per le props del componente
interface GuastoAlertProps {
  performanceRatio: number;  // Rapporto di performance dell'impianto (in percentuale)
  irraggiamento?: number;  // Irraggiamento solare in W/m² (opzionale, può essere undefined)
}

// Componente per visualizzare un alert di possibile guasto all'impianto
// Analizza i dati di performance e irraggiamento per rilevare anomalie
export default function GuastoAlert({ performanceRatio, irraggiamento }: GuastoAlertProps) {
  // Logica di rilevamento guasto:
  // - Irraggiamento deve esistere (non undefined/null)
  // - Irraggiamento deve essere alto (> 500 W/m²) = condizioni ottimali per produzione
  // - Performance ratio deve essere bassa (< 50%) = impianto produce meno del previsto
  // Questa combinazione indica un possibile malfunzionamento: sole abbondante ma produzione scarsa
  const isPossibileGuasto = irraggiamento && irraggiamento > 500 && performanceRatio < 50;

  // Se non ci sono condizioni di guasto, non renderizza nulla (componente invisibile)
  // Questo pattern è comune per componenti condizionali che mostrano alert/notifiche
  if (!isPossibileGuasto) return null;

  // Rendering dell'alert in caso di possibile guasto
  return (
    // Box con sfondo rosso chiaro, bordo sinistro rosso acceso per evidenziare l'urgenza
    <div className="mt-3 bg-red-50 border-l-4 border-red-500 p-3 rounded">
      {/* Layout flex per allineare icona e testo orizzontalmente */}
      <div className="flex items-center">
        {/* Emoji di warning come indicatore visivo immediato */}
        <span className="text-red-600 font-bold text-lg mr-2">⚠️</span>
        {/* Container per i messaggi testuali */}
        <div>
          {/* Titolo principale dell'alert */}
          <p className="text-sm font-bold text-red-800">Possibile Guasto Rilevato</p>
          {/* Descrizione dettagliata del problema con suggerimento di azione */}
          <p className="text-xs text-red-600">
            Irraggiamento alto ma produzione bassa - verificare impianto
          </p>
        </div>
      </div>
    </div>
  );
}
