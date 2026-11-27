// GET /api/tests -> lista de testes e se estão bloqueados
const { PRICE_MT, listTestIds, loadTest, isUnlocked } = require('../lib/tests');

module.exports = (req, res) => {
  const tests = listTestIds().map((id) => {
    const t = loadTest(id);
    return {
      id,
      questions: t.questions.length,
      locked: !isUnlocked(req, id),
      price: PRICE_MT,
    };
  });
  res.status(200).json({ tests });
};
