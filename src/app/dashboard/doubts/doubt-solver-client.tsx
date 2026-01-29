'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { solveDoubtAction } from './actions';
import type { AIDoubtSolverOutput, AIDoubtSolverInput } from '@/ai/flows/ai-doubt-solver';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Lightbulb, Loader2, Bot, Upload, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

const FormSchema = z.object({
  question: z.string().optional(),
});

type FormValues = z.infer<typeof FormSchema>;

export default function DoubtSolverClient() {
  const [result, setResult] = useState<AIDoubtSolverOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [isSubmitDisabled, setIsSubmitDisabled] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      question: '',
    },
  });

  const questionValue = form.watch('question');

  useEffect(() => {
    const hasQuestion = questionValue && questionValue.trim() !== '';
    const hasScreenshot = !!screenshot;
    setIsSubmitDisabled(!hasQuestion && !hasScreenshot);
  }, [questionValue, screenshot]);


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeScreenshot = () => {
    setScreenshot(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    if ((!data.question || !data.question.trim()) && !screenshot) {
      toast({
        variant: 'destructive',
        title: 'Input required',
        description: 'Please enter a question or upload a screenshot.',
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    const input: AIDoubtSolverInput = {
      question: data.question,
      ...(screenshot && { screenshotDataUri: screenshot }),
    };

    const response = await solveDoubtAction(input);

    if (response.success && response.data) {
      setResult(response.data);
    } else {
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: response.error,
      });
    }

    setIsLoading(false);
  };

  return (
    <>
      <Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Ask a Question</CardTitle>
              <CardDescription>
                Enter your doubt below, and our AI tutor will provide an explanation. You can also upload a screenshot.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="question"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Question (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Explain the difference between simple and compound interest, or just upload a screenshot."
                        rows={5}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <Label htmlFor="screenshot-upload">Upload Screenshot (Optional)</Label>
                <Input
                  id="screenshot-upload"
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Choose Image
                </Button>
              </div>

              {screenshot && (
                <div className="relative group w-48 h-48 border rounded-md overflow-hidden">
                  <Image src={screenshot} alt="Screenshot preview" layout="fill" objectFit="cover" />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={removeScreenshot}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading || isSubmitDisabled}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? 'Thinking...' : 'Solve Doubt'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {isLoading && (
         <Card>
            <CardContent className="p-6">
                 <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                        <Bot className="h-8 w-8 text-primary" />
                    </div>
                    <div className="flex-1 space-y-2 py-1">
                        <div className="h-4 bg-muted rounded w-3/4 animate-pulse"></div>
                        <div className="space-y-2">
                            <div className="h-4 bg-muted rounded animate-pulse"></div>
                            <div className="h-4 bg-muted rounded w-5/6 animate-pulse"></div>
                        </div>
                    </div>
                </div>
            </CardContent>
         </Card>
      )}

      {result && (
        <Card className="bg-blue-50/50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <Bot className="h-6 w-6 text-primary"/>
                AI Tutor's Explanation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose dark:prose-invert max-w-none">
                <p>{result.explanation}</p>
            </div>
            
          </CardContent>
        </Card>
      )}
    </>
  );
}