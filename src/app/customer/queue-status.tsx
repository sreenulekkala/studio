'use client';

import { useState, useEffect, useTransition } from 'react';
import type { User, QueueState } from '@/lib/types';
import { getState, getWaitTimePrediction, extendShopping } from '../actions';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, User as UserIcon, Clock, Hash, ShoppingCart, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function QueueStatus({ user }: { user: User }) {
  const [state, setState] = useState<QueueState | null>(null);
  const [waitTime, setWaitTime] = useState<{ estimatedWaitTime: number, reasoning: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const fetchData = async () => {
      const [newState, newWaitTime] = await Promise.all([
        getState(),
        getWaitTimePrediction(),
      ]);
      setState(newState);
      setWaitTime(newWaitTime);
    };

    fetchData(); // Initial fetch

    const interval = setInterval(fetchData, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const handleExtendShopping = () => {
    startTransition(async () => {
      const success = await extendShopping(user.id);
      if (success) {
        toast({
          title: 'Time Extended',
          description: "You've been moved to the back of the queue. Take your time!",
        });
        const [newState, newWaitTime] = await Promise.all([
          getState(),
          getWaitTimePrediction(),
        ]);
        setState(newState);
        setWaitTime(newWaitTime);
      } else {
        toast({
          title: 'Action Failed',
          description: 'Could not extend shopping time. You might be too far back in the queue.',
          variant: 'destructive',
        });
      }
    });
  };

  if (!state || !waitTime) {
    return (
      <Card className="w-full max-w-lg text-center animate-pulse">
        <CardHeader>
          <Skeleton className="h-8 w-3/4 mx-auto" />
        </CardHeader>
        <CardContent className="space-y-6 py-10">
            <Skeleton className="h-20 w-20 rounded-full mx-auto" />
            <div className="space-y-2">
                <Skeleton className="h-6 w-1/2 mx-auto" />
                <Skeleton className="h-4 w-1/3 mx-auto" />
            </div>
        </CardContent>
      </Card>
    );
  }

  const userPosition = state.queue.indexOf(user.id) + 1;
  const servingCounter = state.counters.find(c => c.user?.id === user.id);

  if (servingCounter) {
    return (
      <Card className="w-full max-w-lg text-center border-green-500 border-2 shadow-lg shadow-green-500/10">
        <CardHeader>
          <CardTitle className="font-headline text-3xl text-green-600">It's Your Turn!</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 py-10">
          <CheckCircle className="h-20 w-20 text-green-500" />
          <p className="text-xl">Please proceed to</p>
          <p className="text-5xl font-bold font-headline text-primary">Counter {servingCounter.id}</p>
        </CardContent>
      </Card>
    );
  }

  if (userPosition > 0) {
    return (
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-2xl">You are in the queue</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div className="p-4 bg-muted rounded-lg flex flex-col items-center gap-2">
            <Hash className="h-8 w-8 text-primary" />
            <span className="text-sm text-muted-foreground">Your Position</span>
            <span className="text-4xl font-bold">{userPosition}</span>
          </div>
          <div className="p-4 bg-muted rounded-lg flex flex-col items-center gap-2">
            <UsersIcon className="h-8 w-8 text-primary" />
            <span className="text-sm text-muted-foreground">People Ahead</span>
            <span className="text-4xl font-bold">{userPosition - 1}</span>
          </div>
          <div className="p-4 bg-muted rounded-lg flex flex-col items-center gap-2">
            <Clock className="h-8 w-8 text-primary" />
            <span className="text-sm text-muted-foreground">Est. Wait Time</span>
            <span className="text-4xl font-bold">~{waitTime.estimatedWaitTime}<span className="text-lg">min</span></span>
          </div>
        </CardContent>
        {userPosition === 1 && (
            <CardFooter className="flex flex-col gap-4 mt-4 border-t pt-6">
                <p className="text-sm text-center text-muted-foreground">You're next! Need more time?</p>
                <Button onClick={handleExtendShopping} disabled={isPending} variant="outline" className="w-full">
                    {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShoppingCart className="mr-2 h-4 w-4" />}
                    Extend Shopping Time
                </Button>
            </CardFooter>
        )}
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg text-center">
        <CardHeader>
            <CardTitle className="font-headline text-2xl">Something went wrong</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 py-10">
            <Loader2 className="h-16 w-16 text-destructive" />
            <p className="text-muted-foreground">We couldn't find your position in the queue. Please try rejoining.</p>
             <Button onClick={() => window.location.reload()}>Refresh</Button>
        </CardContent>
    </Card>
  )
}
