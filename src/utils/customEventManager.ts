import { 
  GameEvent, 
  PlayerCargo 
} from '../types';
import presidentEventsRaw from '../data/eventos/presidente/eventos_presidente.json';
import governorEventsRaw from '../data/eventos/governador/eventos_governador.json';
import mayorEventsRaw from '../data/eventos/prefeito/eventos_prefeito.json';
import customEventsRepo from '../data/customEvents.json';

const CUSTOM_EVENTS_STORAGE_KEY = 'brasim_custom_events_v2';
const DELETED_EVENTS_STORAGE_KEY = 'brasim_deleted_events_v2';

// Eventos nativos embutidos no jogo
export const DEFAULT_PRESIDENT_EVENTS: GameEvent[] = (presidentEventsRaw as any[]).map(ev => ({
  ...ev,
  cargo: 'PRESIDENTE',
  nome: ev.nome || ev.titulo || 'Despacho Presidencial',
  titulo: ev.titulo || ev.nome || 'Despacho Presidencial',
  opcoes: (ev.opcoes || []).map((op: any) => ({
    ...op,
    nome: op.nome || op.texto,
    texto: op.texto || op.nome || 'Assinar Despacho',
    efeitoDescricao: op.efeitoDescricao || '',
    efeitos: op.efeitos || {}
  }))
}));

export const DEFAULT_GOVERNOR_EVENTS: GameEvent[] = (governorEventsRaw as any[]).map(ev => ({
  ...ev,
  cargo: 'GOVERNADOR',
  nome: ev.nome || ev.titulo || 'Despacho Estadual',
  titulo: ev.titulo || ev.nome || 'Despacho Estadual',
  opcoes: (ev.opcoes || []).map((op: any) => ({
    ...op,
    nome: op.nome || op.texto,
    texto: op.texto || op.nome || 'Assinar Despacho',
    efeitoDescricao: op.efeitoDescricao || '',
    efeitos: op.efeitos || {}
  }))
}));

export const DEFAULT_MAYOR_EVENTS: GameEvent[] = (mayorEventsRaw as any[]).map(ev => ({
  ...ev,
  cargo: 'PREFEITO',
  nome: ev.nome || ev.titulo || 'Despacho Municipal',
  titulo: ev.titulo || ev.nome || 'Despacho Municipal',
  opcoes: (ev.opcoes || []).map((op: any) => ({
    ...op,
    nome: op.nome || op.texto,
    texto: op.texto || op.nome || 'Assinar Despacho',
    efeitoDescricao: op.efeitoDescricao || '',
    efeitos: op.efeitos || {}
  }))
}));

export const DEFAULT_ALL_EVENTS: GameEvent[] = [
  ...DEFAULT_PRESIDENT_EVENTS,
  ...DEFAULT_GOVERNOR_EVENTS,
  ...DEFAULT_MAYOR_EVENTS
];

// Eventos e exclusões salvos no repositório do jogo
const repoCustomEvents: GameEvent[] = (customEventsRepo && Array.isArray((customEventsRepo as any).events))
  ? (customEventsRepo as any).events
  : [];

const repoDeletedIds: string[] = (customEventsRepo && Array.isArray((customEventsRepo as any).deletedIds))
  ? (customEventsRepo as any).deletedIds
  : [];

/**
 * Lê os eventos customizados salvos no localStorage + repositório
 */
export function getSavedCustomEvents(): GameEvent[] {
  const customMap = new Map<string, GameEvent>();
  repoCustomEvents.forEach(e => customMap.set(e.id, e));

  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(CUSTOM_EVENTS_STORAGE_KEY);
      if (raw) {
        const local = JSON.parse(raw) as GameEvent[];
        local.forEach(e => customMap.set(e.id, e));
      }
    }
  } catch (e) {
    console.error('Erro ao ler eventos customizados:', e);
  }
  return Array.from(customMap.values());
}

/**
 * Lê os IDs de eventos deletados pelo usuário + repositório
 */
export function getDeletedEventIds(): string[] {
  const set = new Set<string>(repoDeletedIds);
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(DELETED_EVENTS_STORAGE_KEY);
      if (raw) {
        const local = JSON.parse(raw) as string[];
        local.forEach(id => set.add(id));
      }
    }
  } catch (e) {
    console.error('Erro ao ler IDs de eventos deletados:', e);
  }
  return Array.from(set);
}

/**
 * Salva a lista de eventos customizados
 */
export function saveCustomEventsList(events: GameEvent[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CUSTOM_EVENTS_STORAGE_KEY, JSON.stringify(events));
    }
  } catch (e) {
    console.error('Erro ao salvar eventos customizados:', e);
  }
}

/**
 * Salva a lista de IDs de eventos deletados
 */
export function saveDeletedEventIdsList(ids: string[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(DELETED_EVENTS_STORAGE_KEY, JSON.stringify(ids));
    }
  } catch (e) {
    console.error('Erro ao salvar lista de deletados:', e);
  }
}

/**
 * Retorna o catálogo completo e efetivo de eventos do jogo
 * (Originais + Customizados/Editados - Deletados)
 */
export function getAllEffectiveEvents(): GameEvent[] {
  const customEvents = getSavedCustomEvents();
  const deletedIds = new Set(getDeletedEventIds());

  // Mapear eventos padrão que não foram substituídos por customizados nem deletados
  const customMap = new Map<string, GameEvent>();
  customEvents.forEach(ev => customMap.set(ev.id, ev));

  const result: GameEvent[] = [];

  // 1. Adicionar eventos padrão (se não foram deletados nem sobrescritos)
  for (const defEv of DEFAULT_ALL_EVENTS) {
    if (deletedIds.has(defEv.id)) continue;
    if (customMap.has(defEv.id)) {
      result.push(customMap.get(defEv.id)!);
      customMap.delete(defEv.id); // já incluído
    } else {
      result.push(defEv);
    }
  }

  // 2. Adicionar novos eventos customizados restantes
  for (const customEv of customMap.values()) {
    if (!deletedIds.has(customEv.id)) {
      result.push(customEv);
    }
  }

  return result;
}

/**
 * Retorna os eventos efetivos filtrados por cargo
 */
export function getEffectiveEventsForCargo(cargo: PlayerCargo): GameEvent[] {
  const all = getAllEffectiveEvents();
  return all.filter(ev => ev.cargo === cargo || ev.cargo === 'GERAL');
}

/**
 * Busca um evento específico pelo seu ID
 */
export function getGameEventById(eventId: string): GameEvent | undefined {
  return getAllEffectiveEvents().find(e => e.id === eventId);
}

/**
 * Salva ou atualiza um evento (novo ou edição de existente) e sincroniza nos arquivos do repositório
 */
export function saveOrUpdateGameEvent(event: GameEvent): void {
  const customEvents = getSavedCustomEvents();
  const deletedIds = getDeletedEventIds();

  // Remove dos deletados se estava lá
  const updatedDeleted = deletedIds.filter(id => id !== event.id);
  saveDeletedEventIdsList(updatedDeleted);

  // Atualiza ou insere na lista de customizados
  const index = customEvents.findIndex(e => e.id === event.id);
  if (index >= 0) {
    customEvents[index] = event;
  } else {
    customEvents.push(event);
  }

  saveCustomEventsList(customEvents);

  // Sincroniza diretamente nos arquivos do servidor para que fique disponível a TODOS
  try {
    if (typeof fetch !== 'undefined') {
      fetch('/api/save-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event)
      }).catch(() => {});
    }
  } catch (e) {}
}

/**
 * Exclui um evento do jogo (seja nativo ou customizado) e sincroniza nos arquivos do repositório
 */
export function deleteGameEvent(eventId: string): void {
  // 1. Remove da lista de customizados
  const customEvents = getSavedCustomEvents().filter(e => e.id !== eventId);
  saveCustomEventsList(customEvents);

  // 2. Adiciona à lista de deletados
  const deletedIds = getDeletedEventIds();
  if (!deletedIds.includes(eventId)) {
    deletedIds.push(eventId);
    saveDeletedEventIdsList(deletedIds);
  }

  // Sincroniza com os arquivos do repositório
  try {
    if (typeof fetch !== 'undefined') {
      fetch('/api/delete-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: eventId })
      }).catch(() => {});
    }
  } catch (e) {}
}

/**
 * Restaura todos os eventos originais do jogo
 */
export function resetAllEventsToDefaults(): void {
  localStorage.removeItem(CUSTOM_EVENTS_STORAGE_KEY);
  localStorage.removeItem(DELETED_EVENTS_STORAGE_KEY);
}

/**
 * Exporta todo o módulo de eventos em formato JSON para download ou compartilhamento
 */
export function exportEventsModuleJSON(): string {
  const data = {
    versao: '2.0.0',
    exportadoEm: new Date().toISOString(),
    eventos: getAllEffectiveEvents(),
    customizados: getSavedCustomEvents(),
    deletados: getDeletedEventIds()
  };
  return JSON.stringify(data, null, 2);
}

/**
 * Importa um módulo de eventos via string JSON
 */
export function importEventsModuleJSON(jsonStr: string): { success: boolean; count: number; message: string } {
  try {
    const parsed = JSON.parse(jsonStr);
    if (!parsed) throw new Error('Arquivo JSON inválido.');

    let importedEvents: GameEvent[] = [];
    if (Array.isArray(parsed)) {
      importedEvents = parsed;
    } else if (parsed.eventos && Array.isArray(parsed.eventos)) {
      importedEvents = parsed.eventos;
    } else if (parsed.customizados && Array.isArray(parsed.customizados)) {
      importedEvents = parsed.customizados;
    } else {
      throw new Error('Formato do JSON não reconhecido.');
    }

    // Salvar cada evento importado
    for (const ev of importedEvents) {
      if (ev.id && ev.descricao && ev.opcoes) {
        saveOrUpdateGameEvent(ev);
      }
    }

    return {
      success: true,
      count: importedEvents.length,
      message: `${importedEvents.length} eventos importados e salvos com sucesso no módulo do jogo!`
    };
  } catch (err: any) {
    return {
      success: false,
      count: 0,
      message: `Falha ao importar: ${err.message || 'Erro desconhecido'}`
    };
  }
}
