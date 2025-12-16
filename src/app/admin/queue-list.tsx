'use client';

import type { User } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users } from 'lucide-react';

export default function QueueList({ queue }: { queue: User[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          Waiting Queue ({queue.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {queue.length > 0 ? (
          <ul className="space-y-4">
            {queue.map((user, index) => (
              <li key={user.id} className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
                <div className="text-lg font-bold text-primary w-6 text-center">{index + 1}</div>
                <Avatar>
                  <AvatarImage src={user.avatarUrl} alt={user.name} />
                  <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="font-medium">{user.name}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center text-muted-foreground py-10">
            <Users className="mx-auto h-12 w-12" />
            <p className="mt-4 font-medium">The queue is currently empty.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
