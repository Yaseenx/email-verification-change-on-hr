import React from 'react';

export const JobCardSkeleton: React.FC = () => {
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-6 bg-white dark:bg-slate-900 flex flex-col justify-between gap-5 relative overflow-hidden">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl shimmer-loader shrink-0" />
          <div className="flex-1 flex flex-col gap-2">
            <div className="h-4 w-1/2 rounded shimmer-loader" />
            <div className="h-3 w-1/4 rounded shimmer-loader" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5 mt-2">
          <div className="h-3.5 w-full rounded shimmer-loader" />
          <div className="h-3.5 w-5/6 rounded shimmer-loader" />
          <div className="h-3.5 w-2/3 rounded shimmer-loader" />
        </div>
      </div>
      <div className="flex flex-col gap-4 mt-2">
        <div className="flex flex-col gap-2">
          <div className="h-3 w-20 rounded shimmer-loader" />
          <div className="flex gap-1.5 flex-wrap">
            <div className="h-6 w-14 rounded-md shimmer-loader" />
            <div className="h-6 w-16 rounded-md shimmer-loader" />
            <div className="h-6 w-12 rounded-md shimmer-loader" />
          </div>
        </div>
        <div className="h-9 w-full rounded-xl shimmer-loader pt-2 border-t border-slate-100 dark:border-slate-800/40" />
      </div>
    </div>
  );
};

export const StatsSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="border border-slate-200 dark:border-slate-800 rounded-2xl p-6 bg-white dark:bg-slate-900 flex items-center justify-between">
          <div className="flex flex-col gap-2 flex-1">
            <div className="h-3.5 w-24 rounded shimmer-loader" />
            <div className="h-8 w-16 rounded shimmer-loader" />
          </div>
          <div className="h-12 w-12 rounded-xl shimmer-loader" />
        </div>
      ))}
    </div>
  );
};

export const ApplicationRowSkeleton: React.FC = () => {
  return (
    <div className="flex items-center justify-between p-4 border border-slate-100 dark:border-slate-800/60 rounded-xl bg-white dark:bg-slate-900 gap-4">
      <div className="flex-1 flex flex-col gap-2">
        <div className="h-4 w-1/3 rounded shimmer-loader" />
        <div className="h-3 w-1/4 rounded shimmer-loader" />
      </div>
      <div className="h-6 w-16 rounded-full shimmer-loader" />
      <div className="h-9 w-20 rounded-xl shimmer-loader" />
    </div>
  );
};

export const PageSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col gap-2">
        <div className="h-8 w-1/4 rounded shimmer-loader" />
        <div className="h-4 w-1/3 rounded shimmer-loader" />
      </div>
      <StatsSkeleton />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <JobCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
};
export default PageSkeleton;
