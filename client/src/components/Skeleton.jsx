export const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse bg-slate-700 rounded-xl ${className}`} />
);

export const CardSkeleton = () => (
  <div className="card space-y-4">
    <Skeleton className="h-6 w-1/3" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-5/6" />
    <Skeleton className="h-4 w-4/6" />
  </div>
);

export const JobCardSkeleton = () => (
  <div className="card space-y-3">
    <Skeleton className="h-5 w-2/3" />
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="h-4 w-1/2" />
    <Skeleton className="h-9 w-24 mt-2" />
  </div>
);
