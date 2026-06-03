import { models } from '../models/index.js';

const { User } = models;

const demoUsers = [
  { name: 'Admin User', role: 'Admin', email: 'admin@nyakiamo.io' },
  { name: 'Finance User', role: 'Finance', email: 'finance@nyakiamo.io' },
  { name: 'Procurement User', role: 'Procurement', email: 'procurement@nyakiamo.io' },
  { name: 'Viewer User', role: 'Viewer', email: 'viewer@nyakiamo.io' },
];

export async function seedDemoUsers() {
  await Promise.all(
    demoUsers.map(async (demoUser) => {
      await User.updateOne(
        { email: demoUser.email },
        {
          $setOnInsert: {
            ...demoUser,
          },
        },
        { upsert: true },
      );
    }),
  );
}