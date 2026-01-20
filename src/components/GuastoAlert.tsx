'use client';

interface GuastoAlertProps {
  performanceRatio: number;
  irraggiamento?: number;
}

export default function GuastoAlert({ performanceRatio, irraggiamento }: GuastoAlertProps) {
  // Se l'irraggiamento è alto (> 500 W/m²) ma la performance è bassa (< 50%)
  const isPossibileGuasto = irraggiamento && irraggiamento > 500 && performanceRatio < 50;

  if (!isPossibileGuasto) return null;

  return (
    <div className="mt-3 bg-red-50 border-l-4 border-red-500 p-3 rounded">
      <div className="flex items-center">
        <span className="text-red-600 font-bold text-lg mr-2">⚠️</span>
        <div>
          <p className="text-sm font-bold text-red-800">Possibile Guasto Rilevato</p>
          <p className="text-xs text-red-600">
            Irraggiamento alto ma produzione bassa - verificare impianto
          </p>
        </div>
      </div>
    </div>
  );
}
