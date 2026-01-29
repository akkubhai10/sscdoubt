
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { BarChart, CheckCircle, XCircle, Clock, Repeat, Home, BarChart2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ResponsiveContainer, Bar, XAxis, YAxis, Tooltip, BarChart as RechartsBarChart } from 'recharts';

export default function QuizResultPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const title = searchParams.get('title') || 'Quiz Result';
    const totalQuestions = parseInt(searchParams.get('total') || '25', 10);

    // Placeholder results - in a real app, this would be passed from the quiz session or calculated
    const correctAnswers = Math.floor(totalQuestions * 0.72);
    const incorrectAnswers = Math.floor(totalQuestions * 0.2);
    const unattempted = totalQuestions - correctAnswers - incorrectAnswers;
    const score = (correctAnswers / totalQuestions) * 100;
    const timeTaken = "18:45"; // mm:ss format - this would also be passed as a param ideally

    const chartData = [
      { name: 'Correct', value: correctAnswers, fill: 'hsl(var(--primary))' },
      { name: 'Incorrect', value: incorrectAnswers, fill: 'hsl(var(--destructive))' },
      { name: 'Unattempted', value: unattempted, fill: 'hsl(var(--muted-foreground))' },
    ];


    return (
        <main className="min-h-screen bg-muted/40 p-4 sm:p-8 flex items-center justify-center">
            <Card className="w-full max-w-4xl shadow-lg">
                <CardHeader className="text-center border-b pb-4">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <BarChart2 className="h-8 w-8 text-primary"/>
                        <CardTitle className="text-3xl font-bold">Test Result</CardTitle>
                    </div>
                    <CardDescription className="text-lg">{decodeURIComponent(title)}</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                    <div className="grid md:grid-cols-2 gap-8">
                        {/* Left Side: Stats and Chart */}
                        <div className="flex flex-col gap-6">
                            <Card className="bg-background">
                                <CardHeader>
                                    <CardTitle>Performance Summary</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <p className="font-medium">Score</p>
                                        <p className="font-bold text-2xl text-primary">{score.toFixed(2)}%</p>
                                    </div>
                                    <Progress value={score} aria-label={`${score}% score`} />
                                    
                                    <div className="grid grid-cols-2 gap-4 text-center">
                                         <div>
                                            <p className="text-sm text-muted-foreground">Correct</p>
                                            <p className="text-xl font-bold flex items-center justify-center gap-1 text-green-600"><CheckCircle className="h-5 w-5"/> {correctAnswers}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Incorrect</p>
                                            <p className="text-xl font-bold flex items-center justify-center gap-1 text-red-600"><XCircle className="h-5 w-5"/> {incorrectAnswers}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-muted-foreground">Unattempted</p>
                                            <p className="text-xl font-bold">{unattempted}</p>
                                        </div>
                                         <div>
                                            <p className="text-sm text-muted-foreground">Time Taken</p>
                                            <p className="text-xl font-bold flex items-center justify-center gap-1"><Clock className="h-5 w-5"/> {timeTaken}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="bg-background">
                                 <CardHeader>
                                    <CardTitle>Question Analysis</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="h-48">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <RechartsBarChart data={chartData} layout="vertical" margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                                                <XAxis type="number" hide />
                                                <YAxis dataKey="name" type="category" width={80} tickLine={false} axisLine={false} />
                                                <Tooltip
                                                    cursor={{ fill: 'hsl(var(--muted))' }}
                                                    content={({ active, payload }) => {
                                                        if (active && payload && payload.length) {
                                                            return (
                                                                <div className="rounded-lg border bg-background p-2 shadow-sm">
                                                                <div className="grid grid-cols-2 gap-2">
                                                                    <div className="flex flex-col">
                                                                    <span className="text-[0.70rem] uppercase text-muted-foreground">
                                                                        {payload[0].payload.name}
                                                                    </span>
                                                                    <span className="font-bold text-muted-foreground">
                                                                        {payload[0].value}
                                                                    </span>
                                                                    </div>
                                                                </div>
                                                                </div>
                                                            )
                                                        }
                                                        return null
                                                    }}
                                                />
                                                <Bar dataKey="value" barSize={30} radius={[0, 4, 4, 0]} />
                                            </RechartsBarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Side: Actions & Review */}
                        <div className="flex flex-col gap-6 items-center justify-center bg-muted/50 p-6 rounded-lg">
                            <div className="text-center">
                                <h3 className="text-2xl font-bold">Great Effort!</h3>
                                <p className="text-muted-foreground mt-2">Review your answers to learn from your mistakes.</p>
                            </div>
                           
                            <div className="w-full space-y-3">
                                <Button className="w-full" size="lg">
                                    <BarChart className="mr-2 h-5 w-5" />
                                    View Detailed Analysis
                                </Button>
                                 <Button variant="outline" className="w-full" size="lg" onClick={() => router.back()}>
                                    <Repeat className="mr-2 h-5 w-5" />
                                    Retake Test
                                </Button>
                                <Button variant="secondary" className="w-full" size="lg" onClick={() => router.push('/dashboard')}>
                                    <Home className="mr-2 h-5 w-5" />
                                    Back to Home
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </main>
    );
}
