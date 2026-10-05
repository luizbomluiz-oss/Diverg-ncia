import { GameState, PhotoLibraryItem } from '../types';
import customPhotosRepo from '../data/customPhotos.json';

const repoCustomPhotos: PhotoLibraryItem[] = Array.isArray(customPhotosRepo) ? (customPhotosRepo as PhotoLibraryItem[]) : [];

/**
 * Catálogo Oficial de Retratos e Fotos Pré-Carregadas no Sistema
 * Todas as fotos apontam para arquivos locais válidos em /photos/
 */
export const BUILTIN_PHOTO_PRESETS: PhotoLibraryItem[] = [
  // Presidência & Planalto
  { id: 'lula', name: 'Luiz Inácio Lula da Silva', url: '/photos/lula.jpg', gender: 'masculino', category: 'politico', tags: ['presidente', 'planalto', 'pt'] },
  { id: 'arthur_lira', name: 'Arthur Lira', url: '/photos/arthur_lira.jpg', gender: 'masculino', category: 'politico', tags: ['camara', 'deputado', 'pp'] },
  { id: 'rodrigo_pacheco', name: 'Rodrigo Pacheco', url: '/photos/rodrigo_pacheco.jpg', gender: 'masculino', category: 'politico', tags: ['senado', 'senador', 'psd'] },
  { id: 'flavio_bolsonaro', name: 'Flávio Bolsonaro', url: '/photos/flavio_bolsonaro.jpg', gender: 'masculino', category: 'politico', tags: ['senado', 'senador', 'pl'] },
  { id: 'sergio_moro', name: 'Sergio Moro', url: '/photos/sergio_moro.jpg', gender: 'masculino', category: 'politico', tags: ['senador', 'uniao'] },

  // Governadores
  { id: 'tarcisio_freitas', name: 'Tarcísio de Freitas', url: '/photos/tarcisio_freitas.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'sp', 'republicanos'] },
  { id: 'romeu_zema', name: 'Romeu Zema', url: '/photos/zema.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'mg', 'novo'] },
  { id: 'claudio_castro', name: 'Cláudio Castro', url: '/photos/claudio_castro.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'rj', 'pl'] },
  { id: 'eduardo_leite', name: 'Eduardo Leite', url: '/photos/eduardo_leite.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'rs', 'psdb'] },
  { id: 'jeronimo_rodrigues', name: 'Jerônimo Rodrigues', url: '/photos/jeronimo_rodrigues.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'ba', 'pt'] },
  { id: 'ratinho_junior', name: 'Ratinho Júnior', url: '/photos/ratinho_junior.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'pr', 'psd'] },
  { id: 'ronaldo_caiado', name: 'Ronaldo Caiado', url: '/photos/ronaldo_caiado.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'go', 'uniao'] },
  { id: 'helder_barbalho', name: 'Helder Barbalho', url: '/photos/helder_barbalho.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'pa', 'mdb'] },
  { id: 'raquel_lyra', name: 'Raquel Lyra', url: '/photos/raquel_lyra.jpg', gender: 'feminino', category: 'politico', tags: ['governador', 'pe', 'psdb'] },
  { id: 'fatima_bezerra', name: 'Fátima Bezerra', url: '/photos/fatima_bezerra.jpg', gender: 'feminino', category: 'politico', tags: ['governador', 'rn', 'pt'] },
  { id: 'rafael_fonteles', name: 'Rafael Fonteles', url: '/photos/rafael_fonteles.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'pi', 'pt'] },
  { id: 'eduardo_riedel', name: 'Eduardo Riedel', url: '/photos/eduardo_riedel.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'ms', 'psdb'] },
  { id: 'mauro_mendes', name: 'Mauro Mendes', url: '/photos/mauro_mendes.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'mt', 'uniao'] },
  { id: 'joao_azevedo', name: 'João Azevêdo', url: '/photos/joao_azevedo.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'pb', 'psb'] },
  { id: 'carlos_brandao', name: 'Carlos Brandão', url: '/photos/carlos_brandao.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'ma', 'psb'] },
  { id: 'renato_casagrande', name: 'Renato Casagrande', url: '/photos/renato_casagrande.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'es', 'psb'] },
  { id: 'jorginho_mello', name: 'Jorginho Mello', url: '/photos/jorginho_mello.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'sc', 'pl'] },
  { id: 'ibaneis_rocha', name: 'Ibaneis Rocha', url: '/photos/ibaneis_rocha.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'df', 'mdb'] },
  { id: 'wilson_lima', name: 'Wilson Lima', url: '/photos/wilson_lima.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'am', 'uniao'] },
  { id: 'wanderlei_barbosa', name: 'Wanderlei Barbosa', url: '/photos/wanderlei_barbosa.jpg', gender: 'masculino', category: 'politico', tags: ['governador', 'to', 'republicanos'] },

  // STF & Magistratura
  { id: 'barroso', name: 'Luís Roberto Barroso', url: '/photos/barroso.jpg', gender: 'masculino', category: 'jurista', tags: ['stf', 'ministro', 'presidente_stf'] },
  { id: 'moraes', name: 'Alexandre de Moraes', url: '/photos/moraes.jpg', gender: 'masculino', category: 'jurista', tags: ['stf', 'ministro', 'tse'] },
  { id: 'gilmar', name: 'Gilmar Mendes', url: '/photos/gilmar.jpg', gender: 'masculino', category: 'jurista', tags: ['stf', 'ministro', 'decano'] },
  { id: 'carmen', name: 'Cármen Lúcia', url: '/photos/carmen.jpg', gender: 'feminino', category: 'jurista', tags: ['stf', 'ministra'] },
  { id: 'fachin', name: 'Edson Fachin', url: '/photos/fachin.jpg', gender: 'masculino', category: 'jurista', tags: ['stf', 'ministro'] },
  { id: 'fux', name: 'Luiz Fux', url: '/photos/fux.jpg', gender: 'masculino', category: 'jurista', tags: ['stf', 'ministro'] },
  { id: 'toffoli', name: 'Dias Toffoli', url: '/photos/toffoli.jpg', gender: 'masculino', category: 'jurista', tags: ['stf', 'ministro'] },
  { id: 'nunes_marques', name: 'Kassio Nunes Marques', url: '/photos/nunes_marques.jpg', gender: 'masculino', category: 'jurista', tags: ['stf', 'ministro'] },
  { id: 'mendonca', name: 'André Mendonça', url: '/photos/mendonca.jpg', gender: 'masculino', category: 'jurista', tags: ['stf', 'ministro'] },
  { id: 'zanin', name: 'Cristiano Zanin', url: '/photos/zanin.jpg', gender: 'masculino', category: 'jurista', tags: ['stf', 'ministro'] },
  { id: 'dino', name: 'Flávio Dino', url: '/photos/dino.jpg', gender: 'masculino', category: 'jurista', tags: ['stf', 'ministro'] },
  { id: 'rosa_weber', name: 'Rosa Weber', url: '/photos/rosa_weber.jpg', gender: 'feminino', category: 'jurista', tags: ['stf', 'aposentada'] },
  { id: 'lewandowski', name: 'Ricardo Lewandowski', url: '/photos/lewandowski.jpg', gender: 'masculino', category: 'ministro', tags: ['stf', 'justica'] },

  // PGR & Ministério Público
  { id: 'paulo_gonet', name: 'Paulo Gonet Branco', url: '/photos/paulo_gonet.jpg', gender: 'masculino', category: 'jurista', tags: ['pgr', 'mpf'] },
  { id: 'augusto_aras', name: 'Augusto Aras', url: '/photos/augusto_aras.jpg', gender: 'masculino', category: 'jurista', tags: ['pgr', 'mpf'] },
  { id: 'rodrigo_janot', name: 'Rodrigo Janot', url: '/photos/rodrigo_janot.jpg', gender: 'masculino', category: 'jurista', tags: ['pgr', 'mpf'] },
  { id: 'raquel_dodge', name: 'Raquel Dodge', url: '/photos/raquel_dodge.jpg', gender: 'feminino', category: 'jurista', tags: ['pgr', 'mpf'] },
  { id: 'elizeta_ramos', name: 'Elizeta Ramos', url: '/photos/elizeta_ramos.jpg', gender: 'feminino', category: 'jurista', tags: ['pgr', 'mpf'] },
  { id: 'carlos_frederico', name: 'Carlos Frederico Santos', url: '/photos/carlos_frederico.jpg', gender: 'masculino', category: 'jurista', tags: ['mpf', 'subprocurador'] },
  { id: 'luiza_frischeisen', name: 'Luiza Frischeisen', url: '/photos/luiza_frischeisen.jpg', gender: 'feminino', category: 'jurista', tags: ['mpf', 'subprocuradora'] },
  { id: 'mario_bonsaglia', name: 'Mario Bonsaglia', url: '/photos/mario_bonsaglia.jpg', gender: 'masculino', category: 'jurista', tags: ['mpf', 'subprocurador'] },

  // Juristas Notáveis & Tribunais Superiores (STJ/TCU)
  { id: 'bruno_dantas', name: 'Bruno Dantas', url: '/photos/bruno_dantas.jpg', gender: 'masculino', category: 'jurista', tags: ['tcu', 'jurista'] },
  { id: 'jorge_messias', name: 'Jorge Messias', url: '/photos/jorge_messias.jpg', gender: 'masculino', category: 'jurista', tags: ['agu', 'advogado'] },
  { id: 'vinicius_carvalho', name: 'Vinícius Marques de Carvalho', url: '/photos/vinicius_carvalho.jpg', gender: 'masculino', category: 'jurista', tags: ['cgu', 'jurista'] },
  { id: 'herman_benjamin', name: 'Herman Benjamin', url: '/photos/herman_benjamin.jpg', gender: 'masculino', category: 'jurista', tags: ['stj', 'ministro'] },
  { id: 'maria_thereza', name: 'Maria Thereza de Assis Moura', url: '/photos/maria_thereza.jpg', gender: 'feminino', category: 'jurista', tags: ['stj', 'ministra'] },
  { id: 'daniela_teixeira', name: 'Daniela Teixeira', url: '/photos/daniela_teixeira.jpg', gender: 'feminino', category: 'jurista', tags: ['stj', 'ministra'] },
  { id: 'reynaldo_soares', name: 'Reynaldo Soares da Fonseca', url: '/photos/reynaldo_soares.jpg', gender: 'masculino', category: 'jurista', tags: ['stj', 'ministro'] },
  { id: 'rogerio_schietti', name: 'Rogério Schietti Cruz', url: '/photos/rogerio_schietti.jpg', gender: 'masculino', category: 'jurista', tags: ['stj', 'ministro'] },
  { id: 'og_fernandes', name: 'Og Fernandes', url: '/photos/og_fernandes.jpg', gender: 'masculino', category: 'jurista', tags: ['stj', 'ministro'] },
  { id: 'benedito_goncalves', name: 'Benedito Gonçalves', url: '/photos/benedito_goncalves.jpg', gender: 'masculino', category: 'jurista', tags: ['stj', 'ministro'] },
  { id: 'carol_proner', name: 'Carol Proner', url: '/photos/carol_proner.jpg', gender: 'feminino', category: 'jurista', tags: ['jurista', 'advogada'] },
  { id: 'lenio_streck', name: 'Lenio Streck', url: '/photos/lenio_streck.jpg', gender: 'masculino', category: 'jurista', tags: ['jurista', 'constitucionalista'] },
  { id: 'kakay', name: 'Antônio Carlos de Almeida Castro (Kakay)', url: '/photos/kakay.jpg', gender: 'masculino', category: 'jurista', tags: ['advogado', 'penalista'] }
];

/**
 * Retorna todas as fotos da biblioteca (fotos oficiais embutidas + fotos do repositório + fotos customizadas da sessão)
 */
export function getAllPhotoLibrary(state?: GameState): PhotoLibraryItem[] {
  const customPhotos = state?.photoLibrary || [];
  const map = new Map<string, PhotoLibraryItem>();

  BUILTIN_PHOTO_PRESETS.forEach(p => map.set(p.id, p));
  repoCustomPhotos.forEach(p => map.set(p.id, p));
  customPhotos.forEach(p => map.set(p.id, p));

  let all = Array.from(map.values());
  if (state?.deletedPhotoIds && Array.isArray(state.deletedPhotoIds)) {
    all = all.filter(p => !state.deletedPhotoIds!.includes(p.id));
  }
  return all;
}

/**
 * Adiciona uma nova foto customizada à biblioteca de fotos do GameState e sincroniza nos arquivos do jogo
 */
export function addPhotoToLibrary(
  state: GameState,
  photo: Omit<PhotoLibraryItem, 'id' | 'addedAt' | 'isCustom'>
): GameState {
  const next: GameState = JSON.parse(JSON.stringify(state));
  if (!Array.isArray(next.photoLibrary)) {
    next.photoLibrary = [];
  }

  const id = `custom_photo_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  const newPhotoItem: PhotoLibraryItem = {
    id,
    name: photo.name.trim() || 'Foto Importada',
    url: photo.url.trim(),
    tags: photo.tags || ['custom'],
    gender: photo.gender || 'qualquer',
    category: photo.category || 'politico',
    addedAt: Date.now(),
    isCustom: true
  };

  next.photoLibrary.unshift(newPhotoItem);

  // Sincroniza diretamente no servidor de desenvolvimento
  try {
    if (typeof fetch !== 'undefined') {
      fetch('/api/upload-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newPhotoItem.name,
          dataUrl: newPhotoItem.url,
          category: newPhotoItem.category,
          gender: newPhotoItem.gender,
          tags: newPhotoItem.tags
        })
      })
      .then(res => res.json())
      .then(resData => {
        if (resData && resData.url) {
          newPhotoItem.url = resData.url;
        }
      })
      .catch(() => {});
    }
  } catch (e) {}

  return next;
}

/**
 * Remove uma foto da biblioteca (customizada ou nativa) e sincroniza a exclusão
 */
export function removePhotoFromLibrary(state: GameState, photoId: string): GameState {
  const next: GameState = JSON.parse(JSON.stringify(state));
  if (Array.isArray(next.photoLibrary)) {
    next.photoLibrary = next.photoLibrary.filter(p => p.id !== photoId);
  }
  if (!next.deletedPhotoIds) next.deletedPhotoIds = [];
  if (!next.deletedPhotoIds.includes(photoId)) {
    next.deletedPhotoIds.push(photoId);
  }

  try {
    if (typeof fetch !== 'undefined') {
      fetch('/api/delete-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: photoId })
      }).catch(() => {});
    }
  } catch (e) {}

  return next;
}

/**
 * Seleciona aleatoriamente uma foto da biblioteca conforme critérios de gênero e categoria
 * Utilizado quando personagens antigos morrem, se aposentam ou são gerados dinamicamente
 */
export function getRandomPhotoFromLibrary(
  state?: GameState,
  criteria?: { gender?: 'masculino' | 'feminino' | 'qualquer'; category?: string }
): string {
  const all = getAllPhotoLibrary(state);
  let pool = all;

  if (criteria?.gender && criteria.gender !== 'qualquer') {
    const filtered = pool.filter(p => !p.gender || p.gender === criteria.gender || p.gender === 'qualquer');
    if (filtered.length > 0) pool = filtered;
  }

  if (criteria?.category) {
    const filtered = pool.filter(p => p.category === criteria.category);
    if (filtered.length > 0) pool = filtered;
  }

  if (pool.length === 0) return '/photos/lula.jpg';
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex].url;
}

/**
 * Dispara evento global para abrir a Biblioteca de Fotos no Modo Debug
 */
export function openDebugPhotoLibrary(onSelectCallback?: (url: string) => void): void {
  if (typeof window === 'undefined') return;
  const event = new CustomEvent('open-debug-photo-library', {
    detail: { onSelect: onSelectCallback }
  });
  window.dispatchEvent(event);
}
