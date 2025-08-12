import { PrismaClient } from '../generated/prisma';
const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: { email: 'admin@example.com', name: 'Admin', passwordHash: '$2b$10$QwY3G0H6bY0YV5ZfS6tPZeJ5VQb2iP2o2nXWkQv0l7f2G5C5Wm7rK', role: 'ADMIN' }
  });

  await prisma.aptitudeQuestion.createMany({
    data: [
      { category: 'Quantitative', question: 'What is 12 + 28?', options: ["30","38","40","42"] as any, correctOptionIndex: 2, solutionExplanation: '12 + 28 = 40' },
      { category: 'Logical', question: 'Find the odd one out: 2, 4, 8, 16, 18', options: ["2","4","8","16","18"] as any, correctOptionIndex: 4, solutionExplanation: '18 breaks the power of 2 pattern' },
    ]
  });

  await prisma.hRQuestion.createMany({
    data: [
      { question: 'Tell me about yourself.', tags: ['intro'] },
      { question: 'What are your strengths and weaknesses?', tags: ['behavioral'] },
      { question: 'Where do you see yourself in 5 years?', tags: ['career'] }
    ]
  });

  await prisma.technicalQuestion.create({
    data: {
      source: 'CUSTOM',
      title: 'Two Sum',
      slug: 'two-sum',
      difficulty: 'EASY',
      prompt: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
      starterCode: { js: 'function twoSum(nums, target) {\n // ...\n}', py: 'def two_sum(nums, target):\n    pass', java: 'class Solution { int[] twoSum(int[] nums, int target) { return new int[0]; } }' } as any,
      testCases: [ { input: '[2,7,11,15], 9', output: '[0,1]' } ] as any,
      constraints: 'Use O(n) time complexity.'
    }
  });

  console.log('Seeded with admin and sample questions.');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());