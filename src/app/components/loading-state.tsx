import { Loader2 } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Loading...' }: LoadingStateProps) {
  return (
    <div className="w-full space-y-4 py-8 animate-in fade-in duration-500">
      <div className="space-y-2">
        <Skeleton className="h-8 w-1/4 rounded-lg" />
        <Skeleton className="h-4 w-1/2 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
      {message && <p className="text-xs text-slate-400 font-medium text-center mt-2">{message}</p>}
    </div>
  );
}

export function FullPageLoader() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header Skeleton */}
      <div className="h-16 border-b border-slate-100 flex items-center px-6 justify-between">
        <Skeleton className="h-8 w-32 rounded-lg" />
        <div className="flex gap-4">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-8 space-y-12">
        {/* Banner Skeleton */}
        <Skeleton className="h-[300px] w-full rounded-3xl" />
        
        {/* Title Section Skeleton */}
        <div className="space-y-4">
          <Skeleton className="h-12 w-1/2 rounded-xl" />
          <Skeleton className="h-6 w-3/4 rounded-lg" />
        </div>

        {/* Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="space-y-4">
              <Skeleton className="h-48 w-full rounded-2xl" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
