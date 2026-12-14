// Quando o alarme da tabela ABICOM toca. Separado do scrape-mercado.mjs para o teste poder
// importar sem disparar uma raspagem inteira.

// Dias de CALENDÁRIO entre a data da tabela e hoje, no fuso em que o Mac roda.
// Contar por milissegundos erra a fronteira: 'T12:00:00' sem fuso é lido como local e,
// comparado com um agora em UTC, 5 dias de calendário davam 4 até meio-dia.
export const diaLocal = (ms = Date.now()) => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'America/Cuiaba' });
export const idadeEmDias = (iso, agora = Date.now()) =>
  Math.round((Date.parse(diaLocal(agora) + 'T00:00:00Z') - Date.parse(iso + 'T00:00:00Z')) / 864e5);

// "post PPI não encontrado" NÃO é motivo de alarme: só quer dizer que a rodada foi antes de a
// ABICOM publicar o dia. O que precisa tocar é o post existir e a tabela não ser lida — essa é a
// falha que degradava em silêncio (01/12/2026: painel com defasagem de 24/07).
export function motivoAlarme(erroAbicom, data, idade) {
  if (!data) return 'sem-tabela';
  if (erroAbicom && !/post PPI n[ãa]o encontrado/.test(erroAbicom)) return 'ocr';
  if (idade != null && idade > 4) return 'velha'; // diária em dia útil: 4 cobre feriado emendado
  return null;
}
