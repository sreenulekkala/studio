import { Users } from 'lucide-react';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="p-2 bg-primary/20 rounded-lg">
        <Users className="h-6 w-6 text-primary" />
      </div>
      <h1 className="text-3xl font-bold font-headline text-foreground">
        QueueUp
      </h1>
    </div>
  );
}
