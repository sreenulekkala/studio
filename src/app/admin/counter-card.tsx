'use client';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { Counter } from '@/lib/types';
import { CheckCircle, PlayCircle, User } from 'lucide-react';

interface CounterCardProps {
  counter: Counter;
  onCallNext: (counterId: number) => void;
  onFinish: (counterId: number) => void;
  isQueueEmpty: boolean;
  isPending: boolean;
}

export default function CounterCard({ counter, onCallNext, onFinish, isQueueEmpty, isPending }: CounterCardProps) {
  const isServing = counter.status === 'serving';

  return (
    <Card className={`flex flex-col transition-all duration-300 ${isServing ? 'bg-secondary/50' : 'bg-card'}`}>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="font-headline text-xl">Counter {counter.id}</CardTitle>
          <Badge variant={isServing ? 'default' : 'secondary'} className={isServing ? 'bg-primary' : 'bg-green-500 text-white'}>
            {isServing ? 'Busy' : 'Open'}
          </Badge>
        </div>
        <CardDescription>Status of this checkout counter.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col items-center justify-center text-center p-6">
        {isServing && counter.user ? (
          <div className="flex flex-col items-center gap-4 animate-in fade-in-50">
            <Avatar className="w-20 h-20 border-4 border-primary">
              <AvatarImage src={counter.user.avatarUrl} alt={counter.user.name} />
              <AvatarFallback>{counter.user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="font-semibold text-lg">{counter.user.name}</div>
            <p className="text-sm text-muted-foreground">is being served.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 text-muted-foreground">
             <User className="w-20 h-20 text-green-500/50" />
            <p className="font-medium">This counter is available.</p>
          </div>
        )}
      </CardContent>
      <CardFooter>
        {isServing ? (
          <Button
            className="w-full bg-green-600 hover:bg-green-700"
            onClick={() => onFinish(counter.id)}
            disabled={isPending}
          >
            <CheckCircle className="mr-2 h-4 w-4" /> Finish & Free Counter
          </Button>
        ) : (
          <Button
            className="w-full"
            onClick={() => onCallNext(counter.id)}
            disabled={isQueueEmpty || isPending}
          >
            <PlayCircle className="mr-2 h-4 w-4" /> Call Next Customer
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
