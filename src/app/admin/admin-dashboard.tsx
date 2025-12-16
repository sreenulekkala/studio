'use client';

import { useEffect, useState, useTransition } from 'react';
import type { QueueState, User } from '@/lib/types';
import { getState, callNextUser, finishUser } from '../actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CounterCard from './counter-card';
import QueueList from './queue-list';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminDashboard({ initialState }: { initialState: QueueState }) {
  const [state, setState] = useState<QueueState>(initialState);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const allUsers = state.users;
  const queueUsers = state.queue.map(userId => allUsers.find(u => u.id === userId)).filter(Boolean) as User[];
  
  useEffect(() => {
    setIsLoading(false);
    const interval = setInterval(async () => {
      const newState = await getState();
      setState(newState);
    }, 3000); // Poll every 3 seconds

    return () => clearInterval(interval);
  }, []);

  const handleCallNext = (counterId: number) => {
    startTransition(async () => {
      await callNextUser(counterId);
      const newState = await getState();
      setState(newState);
    });
  };

  const handleFinish = (counterId: number) => {
    startTransition(async () => {
      await finishUser(counterId);
      const newState = await getState();
      setState(newState);
    });
  };
  
  if (isLoading) {
      return <AdminDashboardSkeleton />;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Counters</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {state.counters.map(counter => (
              <CounterCard
                key={counter.id}
                counter={counter}
                onCallNext={handleCallNext}
                onFinish={handleFinish}
                isQueueEmpty={queueUsers.length === 0}
                isPending={isPending}
              />
            ))}
          </CardContent>
        </Card>
      </div>

      <div>
        <QueueList queue={queueUsers} />
      </div>
    </div>
  );
}


function AdminDashboardSkeleton() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-32" />
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Skeleton className="h-60 rounded-lg" />
                        <Skeleton className="h-60 rounded-lg" />
                        <Skeleton className="h-60 rounded-lg" />
                    </CardContent>
                </Card>
            </div>
            <div>
                <Card>
                    <CardHeader>
                         <Skeleton className="h-8 w-40" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4"><Skeleton className="h-12 w-12 rounded-full" /><Skeleton className="h-6 flex-1" /></div>
                        <div className="flex items-center gap-4"><Skeleton className="h-12 w-12 rounded-full" /><Skeleton className="h-6 flex-1" /></div>
                        <div className="flex items-center gap-4"><Skeleton className="h-12 w-12 rounded-full" /><Skeleton className="h-6 flex-1" /></div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
