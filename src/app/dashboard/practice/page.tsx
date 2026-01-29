
'use client';

import { useState, useEffect } from 'react';
import Link from "next/link";
import { Dumbbell, Bookmark, Loader2, BookOpen } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { getPracticeSets } from '@/app/admin/actions';

type PracticeData = Awaited<ReturnType<typeof getPracticeSets>>;

// Placeholder bookmarked questions. In a real app, this would be fetched from user data.
const bookmarkedQuestionsData = {
    Maths: {
        "Speed & Distance": [
            { id: 1, question: "If a boat goes 7 km upstream in 42 minutes and the speed of the stream is 3 kmph, then the speed of the boat in still water is:"},
        ],
        "Number System": [
             { id: 2, question: "Which of the following is a prime number?"},
        ]
    },
     Reasoning: {
        Analogy: [
            { id: 4, question: "Which of the following is the same as 'Country, President, State'?"},
        ],
    },
    English: {
        Vocabulary: [
            { id: 3, question: "Select the most appropriate synonym of the given word: 'Clandestine'"},
        ]
    },
    GK: {
        History: [
            { id: 5, question: "The Battle of Plassey was fought in which year?"},
        ]
    }
};


export default function PracticeZonePage() {
  const [practiceData, setPracticeData] = useState<PracticeData>({});
  const [isLoading, setIsLoading] = useState(true);
  const hasBookmarks = Object.keys(bookmarkedQuestionsData).length > 0;

  useEffect(() => {
    const fetchPracticeData = async () => {
        setIsLoading(true);
        const data = await getPracticeSets();
        setPracticeData(data);
        setIsLoading(false);
    };
    fetchPracticeData();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="bg-red-100 dark:bg-red-900/50 p-2 rounded-md">
            <Dumbbell className="h-6 w-6 text-red-600 dark:text-red-400" />
        </div>
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Practice Zone</h1>
            <p className="text-muted-foreground">Sharpen your skills with targeted practice questions.</p>
        </div>
      </div>
        <Card>
            <CardContent className="p-0">
                <Tabs defaultValue="chapters">
                    <div className="p-4 border-b">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="chapters">Chapter-wise Practice</TabsTrigger>
                            <TabsTrigger value="bookmarks"><Bookmark className="mr-2 h-4 w-4"/>Bookmarked Questions</TabsTrigger>
                        </TabsList>
                    </div>
                     <TabsContent value="chapters" className="m-0">
                        {isLoading ? (
                            <div className="flex justify-center items-center h-64">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : Object.keys(practiceData).length === 0 ? (
                            <div className="text-center py-16 text-muted-foreground">
                                <BookOpen className="mx-auto h-12 w-12 text-gray-300" />
                                <p className="mt-4 font-semibold">No Practice Sets Found</p>
                                <p>Practice sets added from the Admin Panel will appear here.</p>
                            </div>
                        ) : (
                         <Accordion type="multiple" className="w-full">
                            {Object.entries(practiceData).map(([subject, chapters], subjectIndex) => (
                                <AccordionItem value={`subject-${subjectIndex}`} key={subject} className="px-6 last:border-b-0">
                                    <AccordionTrigger className="text-lg font-semibold">{subject}</AccordionTrigger>
                                    <AccordionContent>
                                        <Accordion type="multiple" className="w-full" >
                                             {Object.entries(chapters).map(([chapter, types], chapterIndex) => (
                                                <AccordionItem value={`chapter-${subjectIndex}-${chapterIndex}`} key={chapter} className="pl-4 border-none">
                                                    <AccordionTrigger>{chapter}</AccordionTrigger>
                                                    <AccordionContent className="space-y-2 pt-2">
                                                        {types.map(type => (
                                                            <div key={type.id} className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                                                                <p className="font-medium">{type.title}</p>
                                                                <Button asChild>
                                                                    <Link href={`/dashboard/quiz/session?type=practice&id=${type.id}&title=${encodeURIComponent(type.title)}`}>
                                                                        Start Practice
                                                                    </Link>
                                                                </Button>
                                                            </div>
                                                        ))}
                                                    </AccordionContent>
                                                </AccordionItem>
                                             ))}
                                        </Accordion>
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                         </Accordion>
                        )}
                    </TabsContent>
                    <TabsContent value="bookmarks" className="m-0 p-0">
                         <Card>
                            <CardHeader className="px-6 pt-6">
                                <CardTitle>Your Bookmarked Questions</CardTitle>
                                <CardDescription>Review questions you saved for later, organized by subject and chapter.</CardDescription>
                            </CardHeader>
                            <CardContent className="px-6 pb-6">
                                {hasBookmarks ? (
                                    Object.entries(bookmarkedQuestionsData).map(([subject, chapters]) => (
                                        <Accordion type="single" collapsible className="w-full" key={subject}>
                                            <AccordionItem value={`subject-${subject}`} className="border-t">
                                                <AccordionTrigger className="text-lg font-semibold">{subject}</AccordionTrigger>
                                                <AccordionContent>
                                                    {Object.entries(chapters).map(([chapter, questions]) => (
                                                        <Accordion type="single" collapsible className="w-full" key={chapter}>
                                                            <AccordionItem value={`chapter-${chapter}`} className="pl-4 border-none">
                                                                <AccordionTrigger>{chapter}</AccordionTrigger>
                                                                <AccordionContent className="space-y-4 pt-2">
                                                                    {questions.map(q => (
                                                                        <div key={q.id} className="p-4 border rounded-lg bg-background/50">
                                                                            <p className="font-semibold">{q.question}</p>
                                                                            <Button variant="outline" size="sm" className="mt-3">View Answer</Button>
                                                                        </div>
                                                                    ))}
                                                                </AccordionContent>
                                                            </AccordionItem>
                                                        </Accordion>
                                                    ))}
                                                </AccordionContent>
                                            </AccordionItem>
                                        </Accordion>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground">
                                        <Bookmark className="mx-auto h-12 w-12 text-gray-300" />
                                        <p className="mt-4">You haven't bookmarked any questions yet.</p>
                                        <p>Click the bookmark icon during a practice session to save a question.</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    </div>
  );
}
