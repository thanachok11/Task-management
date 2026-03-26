'use client';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Fatal Global Error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-white text-black flex flex-col items-center justify-center p-8">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Something went critically wrong!</h2>
          <div className="bg-neutral-100 p-4 rounded text-left max-w-2xl w-full overflow-auto text-sm font-mono whitespace-pre-wrap text-red-500 mb-6">
            {error.message}
            <br />
            {error.stack}
          </div>
          <Button onClick={() => reset()} className="bg-black text-white hover:bg-neutral-800">
            Try again
          </Button>
        </div>
      </body>
    </html>
  );
}
