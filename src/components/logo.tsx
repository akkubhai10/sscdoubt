import type { SVGProps } from 'react';
import { cn } from '@/lib/utils';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('h-8 w-8', props.className)}
      {...props}
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="M15.5 8.5c-.75-1-2-1.5-3.5-1.5s-2.75.5-3.5 1.5" />
      <path d="M15.5 15.5c-.75 1-2 1.5-3.5 1.5s-2.75-.5-3.5-1.5" />
      <path d="M8.5 8.5c1 .75 1.5 2 1.5 3.5s-.5 2.75-1.5 3.5" />
      <path d="M15.5 8.5c-1 .75-1.5 2-1.5 3.5s.5 2.75 1.5 3.5" />
    </svg>
  );
}
