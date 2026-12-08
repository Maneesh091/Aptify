import DailyThought from '../models/DailyThought.js';

// Curated local collection so every day gets a unique Thought of the Day with zero LLM calls.
export const CURATED_THOUGHTS = [
  { thought: 'Steady focus for twenty minutes beats three hours of distracted effort.', author: 'Study Note' },
  { thought: 'Every mistake you review today becomes one less hesitation tomorrow.', author: 'Study Note' },
  { thought: 'Understanding why an answer works is worth ten memorized shortcuts.', author: 'Study Note' },
  { thought: 'Small, honest progress each day quietly builds real confidence.', author: 'Study Note' },
  { thought: 'Read the question slowly once; clarity saves more time than speed.', author: 'Study Note' },
  { thought: 'Consistency turns difficult subjects into familiar territory.', author: 'Study Note' },
  { thought: 'Do not fear tough topics—break them into one small idea at a time.', author: 'Study Note' },
  { thought: 'A calm mind spots the detail that a rushed mind skips.', author: 'Study Note' },
  { thought: 'Practice reveals gaps gently before exam day tests them.', author: 'Study Note' },
  { thought: 'Master the fundamentals first, and complex problems become simpler.', author: 'Study Note' },
  { thought: 'Progress is rarely loud; it shows up in the questions you no longer miss.', author: 'Study Note' },
  { thought: 'Curiosity makes learning feel lighter than pressure ever will.', author: 'Study Note' },
  { thought: 'One well-understood concept unlocks five related questions.', author: 'Study Note' },
  { thought: 'Rest is part of preparation; a fresh mind reasons sharper.', author: 'Study Note' },
  { thought: 'Test yourself early so your weak spots have time to grow strong.', author: 'Study Note' },
  { thought: 'Compare where you are today with last week, not with anyone else.', author: 'Study Note' },
  { thought: 'Eliminating wrong options thoughtfully is half of problem solving.', author: 'Study Note' },
  { thought: 'Write down what surprised you after every test; that is where growth lives.', author: 'Study Note' },
  { thought: 'Discipline is simply keeping the small promise you made to yourself this morning.', author: 'Study Note' },
  { thought: 'Hard practice questions are gifts—they stretch how you think.', author: 'Study Note' },
  { thought: 'Confidence is built in quiet practice sessions long before results arrive.', author: 'Study Note' },
  { thought: 'When stuck, re-read what is given; the clue is usually sitting in plain sight.', author: 'Study Note' },
  { thought: 'Ten focused questions reviewed deeply teach more than fifty skimmed.', author: 'Study Note' },
  { thought: 'Patience with a confusing topic is the shortest path to clarity.', author: 'Study Note' },
  { thought: 'Good habits carry you forward on days when motivation feels low.', author: 'Study Note' },
  { thought: 'Treat every practice test as a friendly rehearsal, never a final verdict.', author: 'Study Note' },
  { thought: 'Precision in small steps prevents careless errors in big problems.', author: 'Study Note' },
  { thought: 'Ask "why is this right?" even when you guessed correctly.', author: 'Study Note' },
  { thought: 'Every expert once paused over the exact basics you are learning now.', author: 'Study Note' },
  { thought: 'Keep your workspace clear and your goal for the next fifteen minutes simple.', author: 'Study Note' },
  { thought: 'Speed follows understanding; never trade accuracy away too early.', author: 'Study Note' },
  { thought: 'A missed question today is a question you will recognize immediately next time.', author: 'Study Note' },
  { thought: 'Learning compounds quietly—each session adds to the ones before it.', author: 'Study Note' },
  { thought: 'Stay curious about patterns across topics; subjects connect more than they seem.', author: 'Study Note' },
  { thought: 'Start before you feel ready; momentum arrives once you begin.', author: 'Study Note' },
  { thought: 'Calm breathing resets focus faster than rereading the same line five times.', author: 'Study Note' },
  { thought: 'Teach a concept out loud in simple words to see how well you truly know it.', author: 'Study Note' },
  { thought: 'Strong foundations hold steady under time pressure.', author: 'Study Note' },
  { thought: 'Give full attention to the question in front of you; forget the last one.', author: 'Study Note' },
  { thought: 'Improvement hides inside the explanations you take time to read.', author: 'Study Note' },
  { thought: 'Even fifteen minutes of focused revision keeps your edge sharp.', author: 'Study Note' },
  { thought: 'Clarity comes from testing your thinking, not just reading notes.', author: 'Study Note' },
  { thought: 'Celebrate finished sessions, not only perfect scores.', author: 'Study Note' },
  { thought: 'Notice the traps that trick you once so they never catch you twice.', author: 'Study Note' },
  { thought: 'A steady pace finishes timed tests stronger than a frantic sprint.', author: 'Study Note' },
  { thought: 'Great problem solvers check edge cases before trusting their first hunch.', author: 'Study Note' },
  { thought: 'Every session adds a brick; trust the wall you are building.', author: 'Study Note' },
  { thought: 'Make time to revisit topics you already like—and one you avoid.', author: 'Study Note' },
  { thought: 'Focus on understanding the rule behind the example.', author: 'Study Note' },
  { thought: 'Show up today with patience, and let practice do its quiet work.', author: 'Study Note' },
];

export function formatDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

  function dayIndexFromKey(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const utcDays = Math.floor(Date.UTC(y, (m || 1) - 1, d || 1) / 86_400_000);
    return Math.abs(utcDays);
  }

  // Preserves one unique Thought of the Day per dateKey without making any LLM call.
  export async function resolveDailyThought({
    dateKey = formatDateKey(),
    thoughtModel = DailyThought,
    thoughtsBank = CURATED_THOUGHTS,
  } = {}) {
    const existing = await thoughtModel.findOne({ dateKey }).lean();
    if (existing) {
      return { dateKey: existing.dateKey, thought: existing.thought, author: existing.author };
    }

    const recent = await thoughtModel.find({}).sort({ dateKey: -1 }).limit(thoughtsBank.length).lean();
    const usedSet = new Set(recent.map((item) => item.thought));

      const startOffset = dayIndexFromKey(dateKey) % thoughtsBank.length;
      let picked = null;
      for (let i = 0; i < thoughtsBank.length; i += 1) {
        const candidate = thoughtsBank[(startOffset + i) % thoughtsBank.length];
        if (!usedSet.has(candidate.thought)) {
          picked = candidate;
          break;
        }
      }
      if (!picked) {
        picked = thoughtsBank[startOffset];
      }

      const saved = await thoughtModel.findOneAndUpdate(
        { dateKey },
        { $setOnInsert: { dateKey, thought: picked.thought, author: picked.author } },
        { upsert: true, new: true }
      );

      return {
        dateKey: saved.dateKey,
        thought: saved.thought,
        author: saved.author,
      };
    }
