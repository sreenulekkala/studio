'use server';

/**
 * @fileOverview Predicts the wait time for a user in the queue using AI.
 *
 * - predictUserWaitTime - A function that predicts the wait time.
 * - PredictUserWaitTimeInput - The input type for the predictUserWaitTime function.
 * - PredictUserWaitTimeOutput - The return type for the predictUserWaitTime function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictUserWaitTimeInputSchema = z.object({
  queueLength: z.number().describe('The current length of the queue.'),
  averageServiceTime: z.number().describe('The average service time per customer in seconds.'),
  numberOfOpenCounters: z.number().describe('The number of currently open counters.'),
  timeOfDay: z.string().describe('The current time of day (e.g., morning, afternoon, evening).'),
  dayOfWeek: z.string().describe('The current day of the week (e.g., Monday, Tuesday).'),
});
export type PredictUserWaitTimeInput = z.infer<typeof PredictUserWaitTimeInputSchema>;

const PredictUserWaitTimeOutputSchema = z.object({
  estimatedWaitTime: z.number().describe('The estimated wait time in minutes.'),
  reasoning: z.string().describe('The AI reasoning behind the estimated wait time.'),
});
export type PredictUserWaitTimeOutput = z.infer<typeof PredictUserWaitTimeOutputSchema>;

export async function predictUserWaitTime(input: PredictUserWaitTimeInput): Promise<PredictUserWaitTimeOutput> {
  return predictUserWaitTimeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictUserWaitTimePrompt',
  input: {schema: PredictUserWaitTimeInputSchema},
  output: {schema: PredictUserWaitTimeOutputSchema},
  prompt: `You are an AI assistant that predicts the wait time for a user in a checkout queue at a grocery store.\n\n  Given the following information, predict the estimated wait time in minutes and provide a brief reasoning for your prediction:\n\n  Queue Length: {{{queueLength}}}\n  Average Service Time per Customer: {{{averageServiceTime}}} seconds\n  Number of Open Counters: {{{numberOfOpenCounters}}}\n  Time of Day: {{{timeOfDay}}}\n  Day of Week: {{{dayOfWeek}}}\n\n  Consider factors like the number of people in the queue, the average time it takes to serve a customer, the number of open counters, the time of day, and the day of the week to make an accurate prediction. Be as accurate as possible. Express wait time in minutes and use only numbers in estimatedWaitTime.`,
});

const predictUserWaitTimeFlow = ai.defineFlow(
  {
    name: 'predictUserWaitTimeFlow',
    inputSchema: PredictUserWaitTimeInputSchema,
    outputSchema: PredictUserWaitTimeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
