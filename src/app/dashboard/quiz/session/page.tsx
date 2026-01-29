
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Clock, ChevronLeft, ChevronRight, X, Check, Bookmark, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Logo } from '@/components/logo';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { getPracticeSetQuestions, getQuizQuestions, getPyqQuestions, type Question } from '@/app/admin/actions';

type TestType = 'practice' | 'quiz' | 'pyq';

function QuizSession() {
    const router = useRouter();
    const searchParams = useSearchParams();
    
    const title = searchParams.get('title') || 'Quiz Session';
    const testId = searchParams.get('id');
    const type = (searchParams.get('type') || 'practice') as TestType;

    const [questions, setQuestions] = useState<Question[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState<(string | null)[]>([]);
    const [timeLeft, setTimeLeft] = useState(0);
    const [bookmarked, setBookmarked] = useState<boolean[]>([]);

    useEffect(() => {
        async function fetchQuestions() {
            if (!testId) {
                setIsLoading(false);
                return;
            }
            setIsLoading(true);
            
            let data;
            if (type === 'practice') {
                data = await getPracticeSetQuestions(testId);
            } else if (type === 'quiz') {
                data = await getQuizQuestions(testId);
            } else if (type === 'pyq') {
                data = await getPyqQuestions(testId);
            }


            if (data && data.questions) {
                setQuestions(data.questions);
                const questionCount = data.questions.length;
                setSelectedAnswers(new Array(questionCount).fill(null));
                setBookmarked(new Array(questionCount).fill(false));
                
                let timeInMinutes = 0;
                if('time' in data && data.time) { // PYQ
                    timeInMinutes = data.time;
                } else { // Practice or Quiz
                    timeInMinutes = questionCount; // Default 1 min per question
                }
                
                setTimeLeft(timeInMinutes * 60);
            }
            setIsLoading(false);
        }
        fetchQuestions();
    }, [testId, type]);

    useEffect(() => {
        if (timeLeft > 0 && !isLoading) {
            const timer = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        handleSubmit();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [timeLeft, isLoading]);

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="ml-4 text-lg">Loading Questions...</p>
            </div>
        );
    }
    
    if (!questions || questions.length === 0) {
         return (
            <div className="flex h-screen items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-4">Questions Not Found</h2>
                    <p className="text-muted-foreground mb-6">Could not load the questions for this test.</p>
                    <Button onClick={() => router.back()}>Go Back</Button>
                </div>
            </div>
        );
    }

    const questionCount = questions.length;

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        }
    };

    const handlePrev = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        }
    };

    const handleSelectOption = (option: string) => {
        const newAnswers = [...selectedAnswers];
        newAnswers[currentQuestionIndex] = option;
        setSelectedAnswers(newAnswers);
    };

    const handleToggleBookmark = () => {
        const newBookmarked = [...bookmarked];
        newBookmarked[currentQuestionIndex] = !newBookmarked[currentQuestionIndex];
        setBookmarked(newBookmarked);
    };
    
    const handleClearResponse = () => {
        const newAnswers = [...selectedAnswers];
        newAnswers[currentQuestionIndex] = null;
        setSelectedAnswers(newAnswers);
    };

    const handleSubmit = () => {
        // In a real app, you would calculate score and send results to the backend
        router.push(`/dashboard/quiz/result?title=${encodeURIComponent(title)}&total=${questionCount}`);
    };

    const currentQuestion = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

    return (
        <div className="flex flex-col min-h-screen bg-muted/40">
            <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background px-4 sm:px-6">
                <div className="flex items-center gap-2">
                    <Logo className="h-8 w-8 text-primary" />
                    <h1 className="text-xl font-semibold hidden sm:block">{decodeURIComponent(title)}</h1>
                </div>
                <div className="flex items-center gap-4">
                     <div className="flex items-center gap-2 font-mono text-lg font-semibold text-primary">
                        <Clock className="h-5 w-5" />
                        <span>{formatTime(timeLeft)}</span>
                    </div>
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button size="sm">Submit Test</Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure you want to submit?</AlertDialogTitle>
                            <AlertDialogDescription>
                                You have answered {selectedAnswers.filter(a => a !== null).length} out of {questionCount} questions.
                                Once submitted, you won't be able to change your answers.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleSubmit}>Confirm Submit</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </header>
            <main className="flex-1 flex flex-col md:flex-row gap-4 p-4 sm:p-6">
                {/* Main Question Area */}
                <div className="flex-[3] flex flex-col">
                    <Card className="flex-1 flex flex-col">
                        <CardHeader className="border-b">
                           <div className="flex justify-between items-center">
                             <CardTitle>Question {currentQuestionIndex + 1}/{questions.length}</CardTitle>
                             <div className="flex gap-2">
                                <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button variant="outline" size="icon" onClick={handleToggleBookmark}>
                                            <Bookmark className={cn("h-4 w-4", bookmarked[currentQuestionIndex] && "fill-amber-400 text-amber-500")} />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>{bookmarked[currentQuestionIndex] ? 'Remove Bookmark' : 'Bookmark Question'}</p>
                                    </TooltipContent>
                                </Tooltip>
                                </TooltipProvider>
                                <Button variant="destructive" size="sm" onClick={handleClearResponse}>Clear Response</Button>
                             </div>
                           </div>
                           <Progress value={progress} className="mt-2" />
                        </CardHeader>
                        <CardContent className="flex-1 py-6">
                            <p className="text-base md:text-lg mb-6">{currentQuestion.questionText}</p>
                            <RadioGroup value={selectedAnswers[currentQuestionIndex] || ""} onValueChange={handleSelectOption} className="space-y-3">
                                {currentQuestion.options.map((option, index) => (
                                    <div key={index} className="flex items-center">
                                        <RadioGroupItem value={option} id={`option-${index}`} />
                                        <Label htmlFor={`option-${index}`} className="ml-3 text-base cursor-pointer flex-1">
                                            {option}
                                        </Label>
                                    </div>
                                ))}
                            </RadioGroup>
                        </CardContent>
                        <CardFooter className="border-t pt-4 flex justify-between">
                            <Button variant="outline" onClick={handlePrev} disabled={currentQuestionIndex === 0}>
                                <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                            </Button>
                            {currentQuestionIndex === questions.length - 1 ? (
                                 <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button className="bg-green-600 hover:bg-green-700">
                                            Save &amp; Submit
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure you want to submit?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            You have answered {selectedAnswers.filter(a => a !== null).length} out of {questionCount} questions.
                                            Once submitted, you won't be able to change your answers.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={handleSubmit}>Confirm Submit</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            ) : (
                                <Button onClick={handleNext}>
                                    Save &amp; Next <ChevronRight className="ml-2 h-4 w-4" />
                                </Button>
                            )}
                        </CardFooter>
                    </Card>
                </div>

                {/* Question Palette */}
                <div className="flex-[1]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Question Palette</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-5 gap-2">
                            {questions.map((q, index) => {
                                const isAnswered = selectedAnswers[index] !== null;
                                const isCurrent = index === currentQuestionIndex;
                                const isBookmarked = bookmarked[index];
                                return (
                                <Button
                                    key={index}
                                    variant={isAnswered ? 'default' : 'outline'}
                                    size="icon"
                                    className={cn(
                                        'h-10 w-10',
                                        isCurrent && 'ring-2 ring-primary ring-offset-2',
                                        isBookmarked && 'bg-amber-300 hover:bg-amber-400 text-amber-900 border-amber-400',
                                        isAnswered && !isBookmarked && 'bg-green-600 hover:bg-green-700 text-white'
                                    )}
                                    onClick={() => setCurrentQuestionIndex(index)}
                                >
                                    {index + 1}
                                </Button>
                                )
                            })}
                        </CardContent>
                         <CardFooter className="flex-col items-start gap-2 pt-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-green-600" /> Answered</div>
                            <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-amber-300" /> Bookmarked</div>
                            <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full border bg-background" /> Unanswered</div>
                         </CardFooter>
                    </Card>
                </div>
            </main>
        </div>
    );
}

export default function QuizSessionPage() {
    return (
        <Suspense fallback={
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        }>
            <QuizSession />
        </Suspense>
    )
}

    
