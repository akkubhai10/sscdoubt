
'use client';

import { useState, useEffect } from 'react';
import Link from "next/link";
import { BrainCircuit, Loader2, BookOpen } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { getQuizzes, getPyqs } from '@/app/admin/actions';

type QuizData = Awaited<ReturnType<typeof getQuizzes>>;
type PyqData = Awaited<ReturnType<typeof getPyqs>>;

export default function QuizZonePage() {
    const [quizData, setQuizData] = useState<QuizData>({});
    const [pyqData, setPyqData] = useState<PyqData>({});
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            const [quizzes, pyqs] = await Promise.all([getQuizzes(), getPyqs()]);
            setQuizData(quizzes);
            setPyqData(pyqs);
            setIsLoading(false);
        };
        fetchData();
    }, []);

    const renderQuizContent = () => {
        if (isLoading) {
            return (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            );
        }
        if (Object.keys(quizData).length === 0) {
            return (
                <div className="text-center py-16 text-muted-foreground">
                    <BookOpen className="mx-auto h-12 w-12 text-gray-300" />
                    <p className="mt-4 font-semibold">No Quizzes Found</p>
                    <p>Quizzes added from the Admin Panel will appear here.</p>
                </div>
            );
        }
        return (
            <Accordion type="multiple" className="w-full">
                {Object.entries(quizData).map(([subject, chapters], index) => (
                  <AccordionItem value={`item-${index}`} key={subject} className="px-6 last:border-b-0">
                    <AccordionTrigger>{subject}</AccordionTrigger>
                    <AccordionContent>
                      <div className="flex flex-col gap-2">
                        {Object.entries(chapters).map(([chapter, quizzes]) => (
                            quizzes.map(quiz => (
                                <div key={quiz.id} className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                                    <p className="font-medium">{quiz.title}</p>
                                    <Button asChild>
                                        <Link href={`/dashboard/quiz/session?type=quiz&id=${quiz.id}&title=${encodeURIComponent(quiz.title)}`}>
                                            Start Quiz
                                        </Link>
                                    </Button>
                                </div>
                            ))
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
            </Accordion>
        );
    };

    const renderPyqContent = () => {
        if (isLoading) {
            return (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            );
        }
        if (Object.keys(pyqData).length === 0) {
            return (
                <div className="text-center py-16 text-muted-foreground">
                    <BookOpen className="mx-auto h-12 w-12 text-gray-300" />
                    <p className="mt-4 font-semibold">No Past Year Papers Found</p>
                    <p>PYQs added from the Admin Panel will appear here.</p>
                </div>
            );
        }
        return (
             <Accordion type="multiple" className="w-full">
                {Object.entries(pyqData).map(([year, sets], index) => (
                <AccordionItem value={`item-${index}`} key={year} className="px-6 last:border-b-0">
                    <AccordionTrigger>{year} Papers</AccordionTrigger>
                    <AccordionContent>
                    <div className="flex flex-col gap-2">
                        {sets.map(set => (
                            <div key={set.id} className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                                <p className="font-medium">{set.setName} ({set.questionCount} Qs)</p>
                                <Button asChild>
                                    <Link href={`/dashboard/quiz/session?type=pyq&id=${set.id}&title=${encodeURIComponent(`${year} ${set.setName}`)}&time=${set.time}`}>
                                        Start Quiz
                                    </Link>
                                </Button>
                            </div>
                        ))}
                    </div>
                    </AccordionContent>
                </AccordionItem>
                ))}
            </Accordion>
        );
    }


  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="bg-sky-100 dark:bg-sky-900/50 p-2 rounded-md">
            <BrainCircuit className="h-6 w-6 text-sky-600 dark:text-sky-400" />
        </div>
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Quiz Zone</h1>
            <p className="text-muted-foreground">Challenge yourself and test your knowledge.</p>
        </div>
      </div>
      <Card>
        <CardContent className="p-0">
          <Tabs defaultValue="chapters">
            <div className="p-4 border-b">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="chapters">Chapter-wise</TabsTrigger>
                    <TabsTrigger value="pyq">Past Year Questions</TabsTrigger>
                </TabsList>
            </div>
            <TabsContent value="chapters" className="m-0">
              {renderQuizContent()}
            </TabsContent>
            <TabsContent value="pyq" className="m-0">
                {renderPyqContent()}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

