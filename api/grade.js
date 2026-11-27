// POST /api/grade  corpo: { testId: 1, answers: { "<idPergunta>": indiceEscolhido } }
// O servidor corrige e aplica a regra 17/25.
const { PASS_MARK, loadTest, isUnlocked } = require('../lib/tests');

module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });

  const body = req.body || {};
  const id = Number(body.testId);
  const answers = body.answers || {};

  const test = loadTest(id);
  if (!test) return res.status(404).json({ error: 'Teste não encontrado.' });
  if (!isUnlocked(req, id)) return res.status(403).json({ error: 'Teste bloqueado.' });

  let correct = 0;
  const review = test.questions.map((q) => {
    const chosen = Number.isInteger(answers[q.id]) ? answers[q.id] : null; // 0 = primeira alternativa
    const correctIndex = q.correctAnswer - 1; // nos ficheiros, 1 = primeira alternativa
    const isCorrect = chosen === correctIndex;
    if (isCorrect) correct++;
    return {
      id: q.id,
      question: q.question,
      image: q.image || null,
      options: q.options,
      chosen,
      correctIndex,
      isCorrect,
    };
  });

  const total = test.questions.length;
  res.status(200).json({
    total,
    correct,
    wrong: total - correct,
    percent: Math.round((correct / total) * 100),
    passed: correct >= PASS_MARK,
    review,
  });
};
