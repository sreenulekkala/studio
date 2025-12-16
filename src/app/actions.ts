'use server';

import { revalidatePath } from 'next/cache';
import {
  getStore,
  addUser,
  addUserToQueue,
  callNextUserToCounter,
  finishServingUser,
  extendUserShopping,
} from '@/lib/store';
import type { User } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { predictUserWaitTime } from '@/ai/flows/predict-user-wait-time';

// Utility to get a random avatar
const getRandomAvatar = () => {
  const randomIndex = Math.floor(Math.random() * PlaceHolderImages.length);
  return PlaceHolderImages[randomIndex].imageUrl;
};

export async function getState() {
  return getStore();
}

export async function registerUser(name: string): Promise<User> {
  const newUser: User = {
    id: crypto.randomUUID(),
    name,
    avatarUrl: getRandomAvatar(),
  };
  addUser(newUser);
  revalidatePath('/admin');
  revalidatePath('/customer');
  return newUser;
}

export async function joinQueue(userId: string) {
  addUserToQueue(userId);
  revalidatePath('/admin');
  revalidatePath('/customer');
}

export async function callNextUser(counterId: number) {
  callNextUserToCounter(counterId);
  revalidatePath('/admin');
  revalidatePath('/customer');
}

export async function finishUser(counterId: number) {
  finishServingUser(counterId);
  revalidatePath('/admin');
  revalidatePath('/customer');
}

export async function extendShopping(userId: string) {
  const success = extendUserShopping(userId);
  if (success) {
    revalidatePath('/admin');
    revalidatePath('/customer');
  }
  return success;
}

export async function getWaitTimePrediction() {
  try {
    const state = getStore();
    const openCounters = state.counters.filter(c => c.status === 'open').length;

    const now = new Date();
    const timeOfDay = now.getHours() < 12 ? 'morning' : now.getHours() < 18 ? 'afternoon' : 'evening';
    const dayOfWeek = now.toLocaleString('en-US', { weekday: 'long' });

    const input = {
      queueLength: state.queue.length,
      averageServiceTime: 90, // average 90 seconds per customer
      numberOfOpenCounters: openCounters,
      timeOfDay,
      dayOfWeek,
    };
    
    // If no one is in the queue, return 0
    if (input.queueLength === 0) {
      return { estimatedWaitTime: 0, reasoning: "The queue is empty." };
    }
    
    // If no counters are open, wait time is effectively infinite, but we'll return a high number
    if (input.numberOfOpenCounters === 0 && input.queueLength > 0) {
        return { estimatedWaitTime: 99, reasoning: "There are no open counters to serve the queue." };
    }

    const prediction = await predictUserWaitTime(input);
    return prediction;

  } catch (error) {
    console.error("AI prediction failed:", error);
    // Fallback calculation
    const state = getStore();
    const openCounters = state.counters.filter(c => c.status === 'open').length;
    if (openCounters === 0) return { estimatedWaitTime: 99, reasoning: "Fallback: No counters open." };
    const waitTime = (state.queue.length / openCounters) * 1.5; // 1.5 mins avg
    return { estimatedWaitTime: Math.max(1, Math.round(waitTime)), reasoning: "AI prediction failed, using fallback calculation." };
  }
}
