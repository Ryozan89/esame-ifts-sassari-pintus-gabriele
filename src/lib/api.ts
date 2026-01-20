// Costante per l'URL base dell'API backend
// Legge dalla variabile d'ambiente NEXT_PUBLIC_API_URL (prefisso NEXT_PUBLIC_ la rende accessibile lato client)
// Se non definita, usa localhost:8000 come fallback per sviluppo locale
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// ========== INTERFACCE TYPESCRIPT ==========
// Definiscono la struttura dei dati per type safety e autocompletamento

// Interfaccia per un impianto solare
export interface Impianto {
  id: number;  // Chiave primaria generata dal database
  nome_parco: string;  // Nome identificativo del parco solare
  latitudine: number;  // Coordinata geografica
  longitudine: number;  // Coordinata geografica
  capacita_max_kw: number;  // Capacità massima di produzione in kilowatt
}

// Interfaccia per una registrazione di produzione
export interface Produzione {
  id: number;  // Chiave primaria
  id_impianto: number;  // Foreign key verso Impianto
  data: string;  // Data in formato ISO (YYYY-MM-DD)
  kwh_prodotti: number;  // Energia prodotta in kilowattora
  ore_funzionamento: number;  // Ore di funzionamento dell'impianto
}

// Interfaccia per le statistiche aggregate di un impianto
export interface ProduzioneStats {
  id_impianto: number;  // ID dell'impianto
  nome_parco: string;  // Nome del parco per visualizzazione
  totale_kwh: number;  // Somma totale dell'energia prodotta
  performance_ratio: number | null;  // Rapporto di performance (può essere null se non calcolabile)
}

// Interfaccia per produzione arricchita con dati meteorologici
export interface ProduzioneConMeteo {
  id: number;  // ID della registrazione
  data: string;  // Data della registrazione
  kwh_prodotti: number;  // Energia prodotta
  ore_funzionamento: number;  // Ore di funzionamento
  performance_ratio: number;  // Rapporto di performance calcolato
  irraggiamento: number | null;  // Irraggiamento solare in MJ/m² (null se dati meteo non disponibili)
}

// Interfaccia per lo storico completo di un impianto
export interface StoricoDettagliato {
  nome_parco: string;  // Nome dell'impianto
  capacita_max_kw: number;  // Capacità massima
  storico: ProduzioneConMeteo[];  // Array di produzioni con dati meteo
}

// ========== API CLIENT ==========
// Oggetto che raggruppa tutte le funzioni per chiamare il backend
// Pattern singleton: tutte le funzioni sono metodi dello stesso oggetto
export const api = {
  
  // ========== SEZIONE IMPIANTI ==========
  // CRUD completo per la gestione degli impianti
  
  // GET /impianti - Recupera tutti gli impianti
  async getImpianti(): Promise<Impianto[]> {
    const res = await fetch(`${API_BASE_URL}/impianti`, {
      cache: 'no-store'  // Disabilita la cache di Next.js per avere sempre dati freschi
    });
    // Gestione errori HTTP: lancia eccezione se la risposta non è ok (status 200-299)
    if (!res.ok) throw new Error('Errore nel caricamento impianti');
    // Parsifica la risposta JSON e restituisce l'array di impianti
    return res.json();
  },

  // GET /impianti/{id} - Recupera un singolo impianto per ID
  async getImpianto(id: number): Promise<Impianto> {
    const res = await fetch(`${API_BASE_URL}/impianti/${id}`, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Errore nel caricamento impianto');
    return res.json();
  },

  // POST /impianti - Crea un nuovo impianto
  // Omit<Impianto, 'id'> significa "tutti i campi di Impianto tranne id"
  // L'id viene generato dal backend, quindi non serve nel payload
  async createImpianto(data: Omit<Impianto, 'id'>): Promise<Impianto> {
    const res = await fetch(`${API_BASE_URL}/impianti`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },  // Specifica che il body è JSON
      body: JSON.stringify(data),  // Serializza l'oggetto JavaScript in JSON string
    });
    if (!res.ok) throw new Error('Errore nella creazione impianto');
    // Restituisce l'impianto creato con l'id generato
    return res.json();
  },

  // PUT /impianti/{id} - Aggiorna un impianto esistente
  async updateImpianto(id: number, data: Omit<Impianto, 'id'>): Promise<Impianto> {
    const res = await fetch(`${API_BASE_URL}/impianti/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Errore nell\'aggiornamento impianto');
    return res.json();
  },

  // DELETE /impianti/{id} - Elimina un impianto
  async deleteImpianto(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/impianti/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Errore nell\'eliminazione impianto');
    // Nessun valore di ritorno (Promise<void>)
  },

  // ========== SEZIONE PRODUZIONE ==========
  // CRUD completo per le registrazioni di produzione
  
  // GET /produzione - Recupera tutte le produzioni, opzionalmente filtrate per impianto
  async getProduzioni(impiantoId?: number): Promise<Produzione[]> {
    // Costruisce l'URL dinamicamente: aggiunge query parameter se impiantoId è fornito
    const url = impiantoId 
      ? `${API_BASE_URL}/produzione?impianto_id=${impiantoId}`
      : `${API_BASE_URL}/produzione`;
    const res = await fetch(url, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Errore nel caricamento produzioni');
    return res.json();
  },

  // POST /produzione - Crea una nuova registrazione di produzione
  async createProduzione(data: Omit<Produzione, 'id'>): Promise<Produzione> {
    const res = await fetch(`${API_BASE_URL}/produzione`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Errore nella creazione produzione');
    return res.json();
  },

  // DELETE /produzione/{id} - Elimina una registrazione di produzione
  async deleteProduzione(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/produzione/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Errore nell\'eliminazione produzione');
  },

  // PUT /produzione/{id} - Aggiorna una registrazione di produzione
  async updateProduzione(id: number, data: Omit<Produzione, 'id'>): Promise<Produzione> {
    const res = await fetch(`${API_BASE_URL}/produzione/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Errore nell\'aggiornamento produzione');
    return res.json();
  },

  // ========== SEZIONE STATISTICHE ==========
  
  // GET /produzione/stats - Recupera statistiche aggregate per tutti gli impianti
  async getStats(): Promise<ProduzioneStats[]> {
    const res = await fetch(`${API_BASE_URL}/produzione/stats`, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Errore nel caricamento statistiche');
    return res.json();
  },

  // ========== SEZIONE METEO ==========
  
  // GET /produzione/meteo/{impiantoId} - Recupera previsioni meteo per un impianto
  // Chiama il backend che a sua volta interroga l'API Open-Meteo
  async getMeteoData(impiantoId: number) {
    const res = await fetch(`${API_BASE_URL}/produzione/meteo/${impiantoId}`, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Errore nel caricamento dati meteo');
    // Ritorna l'oggetto JSON grezzo dall'API Open-Meteo
    return res.json();
  },

  // GET /produzione/storico/{impiantoId} - Recupera lo storico con dati meteo
  // limite: numero di record da recuperare (default 30)
  async getStorico(impiantoId: number, limite: number = 30): Promise<StoricoDettagliato> {
    // Costruisce URL con query parameter per il limite
    const res = await fetch(`${API_BASE_URL}/produzione/storico/${impiantoId}?limite=${limite}`, {
      cache: 'no-store'
    });
    if (!res.ok) throw new Error('Errore nel caricamento storico');
    return res.json();
  },
};
