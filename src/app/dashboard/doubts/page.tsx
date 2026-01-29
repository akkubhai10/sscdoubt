import { Sparkles } from 'lucide-react';
import DoubtSolverClient from './doubt-solver-client';

export default function AiDoubtSolverPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="bg-purple-100 dark:bg-purple-900/50 p-2 rounded-md">
            <Sparkles className="h-6 w-6 text-purple-600 dark:text-purple-400" />
        </div>
        <div>
            <h1 className="text-3xl font-bold tracking-tight">AI Doubt Solver</h1>
            <p className="text-muted-foreground">
            Stuck on a concept? Ask our AI tutor for a simple explanation.
            </p>
        </div>
      </div>
      
      <DoubtSolverClient />
    </div>
  );
}
