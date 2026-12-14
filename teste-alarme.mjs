// Quando o alarme de OCR da ABICOM toca e quando fica calado. Roda sem rede.
//   node teste-alarme.mjs
import { motivoAlarme, idadeEmDias } from './alarme-abicom.mjs';

const HOJE = new Date('2026-12-14T15:00:00Z').getTime();
const idade = (iso) => idadeEmDias(iso, HOJE);

const casos = [
  // [erro do abicom, data da tabela mantida, motivo esperado, o que é]
  [null, '2026-12-14', null, 'tudo certo, tabela do dia'],
  [null, '2026-12-12', null, 'fim de semana: 2 dias, normal'],
  [null, '2026-12-10', null, 'emenda de feriado: 4 dias, ainda passa'],
  [null, '2026-12-09', 'velha', 'parada há 5 dias sem erro: alguma coisa travou'],
  [null, '2026-07-24', 'velha', 'o caso de 01/12/2026: tabela de quatro meses'],
  ['abicom: post PPI não encontrado', '2026-12-14', null, 'rodada cedo, post ainda não saiu: NÃO toca'],
  ['abicom: post PPI nao encontrado', '2026-12-14', null, 'mesma coisa sem acento'],
  ['abicom: rótulos da tabela não encontrados', '2026-12-11', 'ocr', 'OCR não leu os rótulos'],
  ['abicom: Araucária: célula vazia', '2026-12-11', 'ocr', 'OCR comeu uma célula'],
  ['abicom: Paulínia: % não confere ({})', '2026-12-11', 'ocr', 'OCR leu dígito errado'],
  ['abicom: tabela "Acompanhamento diário" não encontrada nas imagens do post 2026-12-14', '2026-12-11', 'ocr', 'post existe, imagem ilegível'],
  ['abicom: rótulos da tabela não encontrados', null, 'sem-tabela', 'sem tabela nenhuma vence o resto'],
  [null, null, 'sem-tabela', 'mercado.json sem abicom'],
];

for (const [erro, data, esp, oque] of casos) {
  const got = motivoAlarme(erro, data, data ? idade(data) : null);
  if (got !== esp) throw new Error(`${oque}: esperado ${esp}, veio ${got}`);
}

// a idade tem de contar dia de calendário, não fuso
if (idade('2026-12-14') !== 0) throw new Error('hoje deve dar 0 dia');
if (idade('2026-12-13') !== 1) throw new Error('ontem deve dar 1 dia');

console.log(`ok: ${casos.length} casos de motivo + 2 de idade`);
