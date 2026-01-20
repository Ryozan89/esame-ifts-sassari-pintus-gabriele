const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface Impianto {
  id: number;
  nome_parco: string;
  latitudine: number;
  longitudine: number;
  capacita_max_kw: number;
}

export interface Produzione {
  id: number;
  id_impianto: number;
  data: string;
  kwh_prodotti: number;
  ore_funzionamento: number;
}

export interface ProduzioneStats {
  id_impianto: number;
  nome_parco: string;
  totale_kwh: number;
  performance_ratio: number | null;
}

export interface ProduzioneConMeteo {
  id: number,
  data: string;
  kwh_prodotti: number;
  ore_funzionamento: number;
  performance_ratio: number;
  irraggiamento: number | null;
}

export interface StoricoDettagliato {
  nome_parco: string;
  capacita_max_kw: number;
  storico: ProduzioneConMeteo[];
}

export const api = {
  // ========== IMPIANTI ==========
  async getImpianti(): Promise<Impianto[]> {
    const res = await fetch(`${API_BASE_URL}/impianti`, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Errore nel caricamento impianti');
    return res.json();
  },

  async getImpianto(id: number): Promise<Impianto> {
    const res = await fetch(`${API_BASE_URL}/impianti/${id}`, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Errore nel caricamento impianto');
    return res.json();
  },

  async createImpianto(data: Omit<Impianto, 'id'>): Promise<Impianto> {
    const res = await fetch(`${API_BASE_URL}/impianti`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Errore nella creazione impianto');
    return res.json();
  },

  async updateImpianto(id: number, data: Omit<Impianto, 'id'>): Promise<Impianto> {
    const res = await fetch(`${API_BASE_URL}/impianti/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Errore nell\'aggiornamento impianto');
    return res.json();
  },

  async deleteImpianto(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/impianti/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Errore nell\'eliminazione impianto');
  },

  // ========== PRODUZIONE ==========
  async getProduzioni(impiantoId?: number): Promise<Produzione[]> {
    const url = impiantoId 
      ? `${API_BASE_URL}/produzione?impianto_id=${impiantoId}`
      : `${API_BASE_URL}/produzione`;
    const res = await fetch(url, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Errore nel caricamento produzioni');
    return res.json();
  },

  async createProduzione(data: Omit<Produzione, 'id'>): Promise<Produzione> {
    const res = await fetch(`${API_BASE_URL}/produzione`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Errore nella creazione produzione');
    return res.json();
  },

  async deleteProduzione(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/produzione/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Errore nell\'eliminazione produzione');
  },

  async updateProduzione(id: number, data: Omit<Produzione, 'id'>): Promise<Produzione> {
    const res = await fetch(`${API_BASE_URL}/produzione/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Errore nell\'aggiornamento produzione');
    return res.json();
  },


  // ========== STATISTICHE ==========
  async getStats(): Promise<ProduzioneStats[]> {
    const res = await fetch(`${API_BASE_URL}/produzione/stats`, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Errore nel caricamento statistiche');
    return res.json();
  },

  // ========== METEO ==========
  async getMeteoData(impiantoId: number) {
    const res = await fetch(`${API_BASE_URL}/produzione/meteo/${impiantoId}`, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Errore nel caricamento dati meteo');
    return res.json();
  },

  async getStorico(impiantoId: number, limite: number = 30): Promise<StoricoDettagliato> {
    const res = await fetch(`${API_BASE_URL}/produzione/storico/${impiantoId}?limite=${limite}`, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Errore nel caricamento storico');
    return res.json();
  },
};
