import '../config/env.js';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Topic from '../models/Topic.js';
import Test from '../models/Test.js';

const STARTER_TOPICS = [
  { name: 'Quantitative Analysis', slug: 'quantitative-analysis', section: 'unified', description: 'Percentages, ratios, probability, and data interpretation.' },
  { name: 'Logical Reasoning', slug: 'logical-reasoning', section: 'unified', description: 'Puzzles, syllogisms, patterns, and deductive logic.' },
  { name: 'Verbal Aptitude', slug: 'verbal-aptitude', section: 'unified', description: 'Comprehension, grammar, synonyms, and critical reasoning.' },
  { name: 'Applied Mathematics', slug: 'applied-mathematics', section: 'unified', description: 'Algebra, permutations, combinations, and time-speed-distance.' },
  { name: 'Data Structures & Algorithms', slug: 'data-structures-algorithms', section: 'unified', description: 'Arrays, trees, graphs, sorting, and complexity analysis.' },
  { name: 'Database Management Systems', slug: 'database-management-systems', section: 'unified', description: 'SQL, normalization, indexing, and transactions.' },
  { name: 'Operating Systems', slug: 'operating-systems', section: 'unified', description: 'Processes, scheduling, deadlocks, and virtual memory.' },
  { name: 'Computer Networks', slug: 'computer-networks', section: 'unified', description: 'OSI model, TCP/IP, routing, and HTTP protocols.' },
];

// Idempotently seeds starter unified subjects and sample tests.
async function seed() {
  await connectDB();

  let admin = await User.findOne({ email: 'admin@aptify.local' });
  if (!admin) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    admin = await User.create({
      name: 'Aptify Admin',
      email: 'admin@aptify.local',
      passwordHash,
      role: 'admin',
    });
  }

  for (const item of STARTER_TOPICS) {
    await Topic.updateOne({ slug: item.slug }, { $setOnInsert: item }, { upsert: true });
  }

  const starterTests = [
    {
      title: 'Quantitative Practice Sprint',
      section: 'unified',
      topicKey: 'quantitative-analysis',
      topicLabel: 'Quantitative Analysis',
      difficulty: 'medium',
      description: 'Timed quantitative practice assessment.',
      durationMinutes: 10,
      questionCount: 5,
      isPublished: true,
      createdBy: admin._id,
    },
    {
      title: 'Logical & Analytical Practice',
      section: 'unified',
      topicKey: 'logical-reasoning',
      topicLabel: 'Logical Reasoning',
      difficulty: 'medium',
      description: 'Logical patterns and reasoning assessment.',
      durationMinutes: 10,
      questionCount: 5,
      isPublished: true,
      createdBy: admin._id,
    },
    {
      title: 'DSA Core Assessment',
      section: 'unified',
      topicKey: 'data-structures-algorithms',
      topicLabel: 'Data Structures & Algorithms',
      difficulty: 'medium',
      description: 'Timed assessment covering core data structures.',
      durationMinutes: 15,
      questionCount: 5,
      isPublished: true,
      createdBy: admin._id,
    },
  ];

  for (const t of starterTests) {
    await Test.updateOne({ title: t.title }, { $setOnInsert: t }, { upsert: true });
  }

  console.log('Seed complete: topics and starter tests ready (Admin login: admin@aptify.local / admin123)');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});

