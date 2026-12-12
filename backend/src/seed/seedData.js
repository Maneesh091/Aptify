import '../config/env.js';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Topic from '../models/Topic.js';
import Test from '../models/Test.js';
import { SUBJECT_CATALOG, normalizeSlug } from '../data/subjectCatalog.js';

// Idempotently seeds starter unified subjects (with curated subtopics) and sample tests.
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

  for (const item of SUBJECT_CATALOG) {
    const slug = normalizeSlug(item.name);
    await Topic.updateOne(
      { slug },
      {
        $setOnInsert: { name: item.name, slug, section: 'unified', description: item.description, isActive: true },
        $addToSet: { subtopics: { $each: item.subtopics } },
      },
      { upsert: true }
    );
  }

  const starterTests = [
    {
      title: 'Quantitative Practice Sprint',
      section: 'unified',
      topicKey: 'quantitative-aptitude',
      topicLabel: 'Quantitative Aptitude',
      subtopicKey: 'percentages-profit-and-loss',
      subtopicLabel: 'Percentages & Profit and Loss',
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
      subtopicKey: 'syllogisms-venn-diagrams',
      subtopicLabel: 'Syllogisms & Venn Diagrams',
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
      subtopicKey: 'trees-binary-search-trees-traversals',
      subtopicLabel: 'Trees, Binary Search Trees & Traversals',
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

