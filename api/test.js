// GET /api/test?id=1 -> perguntas SEM a resposta correta
const { loadTest, isUnlocked } = require('../lib/tests');

module.exports = (req, res) => {
  const id = Number(req.query.id);
  const test = loadTest(id);
  if (!test) return res.status(404).json({ error: 'Teste não encontrado.' });
  if (!isUnlocked(req, id)) return res.status(403).json({ error: 'Teste bloqueado.' });

  const questions = test.questions.map((q) => ({
    id: q.id,
    question: q.question,
    image: q.image || null,
    options: q.options,
    // correctAnswer NÃO é enviado de propósito
  }));
  res.status(200).json({ id, questions });
};
