'use client';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Workspace Level Error:', error);
  }, [error]);

  return (
    <div className="min-h-screen w-full bg-background text-foreground flex flex-col items-center justify-center p-8">
      <h2 className="text-2xl font-bold text-red-500 mb-4">Workspace Area Crashed!</h2>
      <div className="bg-muted p-4 rounded text-left max-w-2xl w-full overflow-auto text-sm font-mono whitespace-pre-wrap text-red-400 mb-6 border border-border">
        {error.message}
        <br/>
        {error.stack}
      </div>
      <Button onClick={() => reset()} className="bg-primary text-primary-foreground hover:bg-primary/90">
        Try again
      </Button>
    </div>
  );
}
