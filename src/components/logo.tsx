import { BrainCircuit } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 text-lg font-bold font-headline',
        className
      )}
    >
      <BrainCircuit className="h-7 w-7 text-primary [filter:drop-shadow(0_0_3px_hsl(var(--primary)))]" />
      <span>Sage Chat</span>
    </div>
  );
}
