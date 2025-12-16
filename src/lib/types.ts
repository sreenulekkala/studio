export type User = {
  id: string;
  name: string;
  avatarUrl: string;
};

export type Counter = {
  id: number;
  status: 'open' | 'serving';
  user: User | null;
};

export type QueueState = {
  users: User[];
  queue: string[]; // Array of user IDs
  counters: Counter[];
};
