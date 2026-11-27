// Lógica partilhada do servidor: carregar testes e decidir o que é gratuito.
const fs = require('fs');
const path = require('path');

const FREE_TESTS = 3;      // testes 1, 2 e 3 são gratuitos
const PRICE_MT = 10;       // preço dos restantes
const PASS_MARK = 17;      // 17 certas ou mais = aprovado
const DIR = path.join(process.cwd(), 'data', 'testes');

function listTestIds() {
  return fs.readdirSync(DIR)
    .map((f) => { const m = /^teste-(\d+)\.json$/.exec(f); return m ? Number(m[1]) : null; })
    .filter((n) => n !== null)
    .sort((a, b) => a - b);
}

function loadTest(id) {
  if (!Number.isInteger(id) || id < 1) return null;
  const file = path.join(DIR, `teste-${id}.json`);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function isFree(id) { return id <= FREE_TESTS; }

// FASE 8/9/11: aqui vamos consultar a base de dados para saber se este
// utilizador pagou. Por agora, ninguém tem testes pagos desbloqueados.
function isUnlocked(req, id) {
  return isFree(id) || false;
}

module.exports = { FREE_TESTS, PRICE_MT, PASS_MARK, listTestIds, loadTest, isFree, isUnlocked };
