
'use client';

import { useState, useEffect } from 'react';
import { SpellCheck, Loader2, BookOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getVocabulary, type VocabularyItem, type VocabularyType } from '@/app/admin/actions';

type VocabularyData = Record<VocabularyType, VocabularyItem[]>;

export default function VocabularyBuilderPage() {
  const [vocabData, setVocabData] = useState<VocabularyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchVocab = async () => {
      setIsLoading(true);
      const data = await getVocabulary();
      setVocabData(data);
      setIsLoading(false);
    };
    fetchVocab();
  }, []);

  const renderContent = (type: VocabularyType, title: string, description: string) => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      );
    }

    const items = vocabData?.[type] || [];

    if (items.length === 0) {
      return (
        <Card>
          <CardContent className="text-center py-16 text-muted-foreground">
            <BookOpen className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 font-semibold">No Content Found</p>
            <p>Data added for this section from the Admin Panel will appear here.</p>
          </CardContent>
        </Card>
      );
    }
    
    if (type === 'daily-words') {
      return (
        <Card>
          <CardHeader>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>
              <Carousel className="w-full max-w-xl mx-auto" opts={{ loop: true }}>
                  <CarouselContent>
                      {items.map((item, index) => (
                          <CarouselItem key={index}>
                              <div className="p-1">
                              <Card>
                                  <CardContent className="flex flex-col items-center justify-center p-6 aspect-video bg-muted/50 rounded-lg">
                                      <p className="text-3xl font-bold tracking-wider uppercase">{item.term}</p>
                                      <p className="text-lg text-muted-foreground mt-4 text-center">{item.meaning}</p>
                                  </CardContent>
                              </Card>
                              </div>
                          </CarouselItem>
                      ))}
                  </CarouselContent>
                  <CarouselPrevious className="-left-12" />
                  <CarouselNext className="-right-12" />
              </Carousel>
          </CardContent>
        </Card>
      );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className={type === 'idioms' ? 'w-1/3' : 'w-[60%]'}>
                              {type === 'idioms' ? 'Idiom/Phrase' : 'Term'}
                            </TableHead>
                            <TableHead>
                              {type === 'ows' ? 'Substitute' : 'Meaning'}
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.term}</TableCell>
                                <TableCell>{item.meaning}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="bg-indigo-100 dark:bg-indigo-900/50 p-2 rounded-md">
            <SpellCheck className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Vocabulary Builder</h1>
            <p className="text-muted-foreground">Master words, phrases, and more.</p>
        </div>
      </div>
      
      <Tabs defaultValue="daily-words">
        <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="daily-words">Daily Words</TabsTrigger>
            <TabsTrigger value="ows">One Word Substitution</TabsTrigger>
            <TabsTrigger value="idioms">Idioms & Phrases</TabsTrigger>
        </TabsList>
        <TabsContent value="daily-words" className="mt-4">
            {renderContent('daily-words', "Today's Words", "Learn new words with memory tricks.")}
        </TabsContent>
        <TabsContent value="ows" className="mt-4">
            {renderContent('ows', 'One Word Substitutions', 'Replace a phrase with a single word.')}
        </TabsContent>
        <TabsContent value="idioms" className="mt-4">
            {renderContent('idioms', 'Idioms & Phrases', 'Understand the figurative meaning of common phrases.')}
        </TabsContent>
      </Tabs>
    </div>
  );
}
