import React from 'react';

interface SkeletonProps {
  width?: string;
  height?: string;
  className?: string;
}

export const Skeleton = ({ width = '100%', height = '1rem', className = '' }: SkeletonProps) => (
  <div className={`skeleton ${className}`} style={{ width, height }} />
);

export const CardSkeleton = () => (
  <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
    <Skeleton height="1.125rem" width="60%" />
    <Skeleton height="2.5rem" width="40%" />
    <Skeleton height="0.875rem" width="80%" />
  </div>
);

export const TableRowSkeleton = ({ cols = 5 }: { cols?: number }) => (
  <tr>
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} style={{ padding: '0.875rem 1rem' }}>
        <Skeleton height="1rem" width={`${60 + Math.random() * 30}%`} />
      </td>
    ))}
  </tr>
);

export const PageSkeleton = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
    <Skeleton height="2rem" width="30%" />
    <Skeleton height="1rem" width="50%" />
    <div className="grid-4" style={{ marginTop: '1rem' }}>
      {[1,2,3,4].map(i => <CardSkeleton key={i} />)}
    </div>
  </div>
);
