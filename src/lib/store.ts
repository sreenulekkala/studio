import { QueueState, User } from './types';

// In a real application, this would be a database like Firestore or DynamoDB.
// This is a simple in-memory store for demonstration purposes.
let state: QueueState = {
  users: [],
  queue: [],
  counters: [
    { id: 1, status: 'open', user: null },
    { id: 2, status: 'open', user: null },
    { id: 3, status: 'open', user: null },
  ],
};

export const getStore = (): QueueState => {
  // Return a deep copy to prevent direct mutation
  return JSON.parse(JSON.stringify(state));
};

export const setStore = (newState: Partial<QueueState>) => {
  state = { ...state, ...newState };
};

export const addUser = (user: User) => {
  if (!state.users.find(u => u.id === user.id)) {
    state.users.push(user);
  }
};

export const addUserToQueue = (userId: string) => {
  if (!state.queue.includes(userId)) {
    state.queue.push(userId);
  }
};

export const callNextUserToCounter = (counterId: number): boolean => {
  const counter = state.counters.find(c => c.id === counterId);
  if (!counter || counter.status !== 'open' || state.queue.length === 0) {
    return false;
  }

  const nextUserId = state.queue.shift();
  if (!nextUserId) return false;

  const user = state.users.find(u => u.id === nextUserId);
  if (!user) {
    // User not found, put the ID back? For now, we assume user exists.
    return false;
  }
  
  counter.user = user;
  counter.status = 'serving';
  return true;
};

export const finishServingUser = (counterId: number): boolean => {
  const counter = state.counters.find(c => c.id === counterId);
  if (!counter || counter.status !== 'serving') {
    return false;
  }

  counter.user = null;
  counter.status = 'open';
  return true;
};

export const extendUserShopping = (userId: string): boolean => {
  const userIndex = state.queue.indexOf(userId);
  // Only allow extending if user is at the front of the queue
  if (userIndex !== 0) {
    return false;
  }

  // Remove from front and add to back
  state.queue.shift();
  state.queue.push(userId);
  return true;
};
