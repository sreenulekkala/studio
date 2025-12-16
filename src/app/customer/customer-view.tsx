'use client';

import { useState, useTransition } from 'react';
import type { User } from '@/lib/types';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { registerUser, joinQueue, getState } from '../actions';
import QueueStatus from './queue-status';
import { Loader2, ScanLine } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';


export default function CustomerView() {
  const [user, setUser] = useLocalStorage<User | null>('queueup-user', null);
  const [name, setName] = useState('');
  const [isInQueue, setIsInQueue] = useState(false);
  const [isCheckingQueue, setIsCheckingQueue] = useState(true);
  const [isPending, startTransition] = useTransition();

  useState(() => {
    if (user) {
        startTransition(async () => {
            const state = await getState();
            const userInQueue = state.queue.includes(user.id);
            const userIsServing = state.counters.some(c => c.user?.id === user.id);
            setIsInQueue(userInQueue || userIsServing);
            setIsCheckingQueue(false);
        });
    } else {
        setIsCheckingQueue(false);
    }
  });


  const handleRegister = () => {
    if (name.trim().length < 2) {
      toast({
        title: 'Invalid Name',
        description: 'Please enter a name with at least 2 characters.',
        variant: 'destructive',
      });
      return;
    }
    startTransition(async () => {
      const newUser = await registerUser(name);
      setUser(newUser);
      toast({
        title: 'Registration Successful!',
        description: `Welcome, ${newUser.name}! You can now join the queue.`,
      });
    });
  };

  const handleJoinQueue = () => {
    if (!user) return;
    startTransition(async () => {
      await joinQueue(user.id);
      setIsInQueue(true);
      toast({
        title: "You're in the queue!",
        description: 'We will notify you when it is your turn.',
        className: 'bg-green-500 text-white'
      });
    });
  };
  
  if (isCheckingQueue) {
      return <Loader2 className="h-12 w-12 animate-spin text-primary" />;
  }

  if (!user) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="font-headline">Ready to Checkout?</CardTitle>
          <CardDescription>First, let us know who you are. This name will be called at the counter.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleRegister()}
          />
          <Button onClick={handleRegister} disabled={isPending} className="w-full">
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Register & Continue
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!isInQueue) {
    return (
       <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="flex flex-col items-center gap-2">
            <Avatar className="w-24 h-24 border-4 border-primary">
                <AvatarImage src={user.avatarUrl} alt={user.name} />
                <AvatarFallback className="text-3xl">{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <CardTitle className="font-headline text-2xl">Welcome, {user.name}!</CardTitle>
          </div>
          <CardDescription>When you are ready, scan the QR code at the checkout area to join the queue.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleJoinQueue} disabled={isPending} size="lg" className="w-full h-16 text-lg">
             {isPending ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : <ScanLine className="mr-2 h-6 w-6" />}
            Simulate QR Scan & Join Queue
          </Button>
        </CardContent>
      </Card>
    );
  }

  return <QueueStatus user={user} />;
}
