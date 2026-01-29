
'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BrainCircuit,
  Dumbbell,
  LayoutGrid,
  Library,
  Newspaper,
  Quote,
  Sparkles,
  SpellCheck,
  Target,
  Youtube,
  Megaphone,
  Loader2,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { getActiveQuote, getImportantMessage, type Quote as QuoteType, type ImportantMessage } from "@/app/admin/actions";

const features = [
  {
    title: "Daily Newspaper",
    description: "Stay updated with the latest current affairs.",
    icon: Newspaper,
    href: "/dashboard/newspaper",
    color: "text-blue-500",
    bgColor: "bg-blue-50",
  },
  {
    title: "AI Doubt Solver",
    description: "Get instant answers to your questions.",
    icon: Sparkles,
    href: "/dashboard/doubts",
    color: "text-purple-500",
    bgColor: "bg-purple-50",
  },
  {
    title: "PDF Library",
    description: "Access a rich collection of study materials.",
    icon: Library,
    href: "/dashboard/library",
    color: "text-green-500",
    bgColor: "bg-green-50",
  },
  {
    title: "Practice Zone",
    description: "Hone your skills with topic-wise questions.",
    icon: Dumbbell,
    href: "/dashboard/practice",
    color: "text-red-500",
    bgColor: "bg-red-50",
  },
  {
    title: "Quiz Zone",
    description: "Test your knowledge and track your progress.",
    icon: BrainCircuit,
    href: "/dashboard/quizzes",
    color: "text-sky-500",
    bgColor: "bg-sky-50",
  },
  {
    title: "Video Lectures",
    description: "Learn from the best with curated video content.",
    icon: Youtube,
    href: "/dashboard/videos",
    color: "text-rose-500",
    bgColor: "bg-rose-50",
  },
  {
    title: "Vocabulary Builder",
    description: "Improve your word power daily.",
    icon: SpellCheck,
    href: "/dashboard/vocabulary",
    color: "text-indigo-500",
    bgColor: "bg-indigo-50",
  },
  {
    title: "Target Tracker",
    description: "Plan and track your study goals.",
    icon: Target,
    href: "/dashboard/tracker",
    color: "text-pink-500",
    bgColor: "bg-pink-50",
  },
];


export default function DashboardHomePage() {
  const { user } = useAuth();
  const displayName = user?.displayName?.split(' ')[0] || 'Aspirant';
  
  const [dailyQuote, setDailyQuote] = useState<string | null>(null);
  const [importantMessage, setImportantMessage] = useState<ImportantMessage | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
        setIsLoading(true);
        const quotePromise = getActiveQuote();
        const messagePromise = getImportantMessage();
        
        const [quote, message] = await Promise.all([quotePromise, messagePromise]);

        if (quote) {
            setDailyQuote(quote.text);
        } else {
            setDailyQuote("The secret of getting ahead is getting started.");
        }
        
        setImportantMessage(message);
        setIsLoading(false);
    }
    fetchData();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome, {displayName}!</h1>
        <p className="text-muted-foreground">
          Here&apos;s your command center for SSC preparation. Let&apos;s get started.
        </p>
      </div>

      {isLoading ? (
        <Card>
            <CardContent className="p-6">
                 <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                        <Loader2 className="h-8 w-8 text-primary animate-spin" />
                    </div>
                    <div className="flex-1 space-y-2 py-1">
                        <div className="h-4 bg-muted rounded w-3/4 animate-pulse"></div>
                        <div className="h-4 bg-muted rounded w-5/6 animate-pulse"></div>
                    </div>
                </div>
            </CardContent>
         </Card>
      ) : importantMessage && importantMessage.active ? (
         <Card className="overflow-hidden">
          <CardHeader className="flex-row items-start bg-muted/50 gap-4 space-y-0 p-4">
            <div className="bg-primary/10 p-2 rounded-md">
                <Megaphone className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
                <CardTitle className="text-lg">{importantMessage.title}</CardTitle>
                {importantMessage.type === 'text' && <CardDescription className="pt-1">{importantMessage.content}</CardDescription>}
            </div>
          </CardHeader>
          {importantMessage.type === 'image' && importantMessage.imageUrl && (
             <CardContent className="p-0">
                <Image 
                    src={importantMessage.imageUrl} 
                    alt={importantMessage.title}
                    width={1200}
                    height={300}
                    className="w-full h-auto object-cover"
                    data-ai-hint="announcement megaphone"
                />
             </CardContent>
          )}
        </Card>
      ) : null}

      <Alert className="bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800">
        <Quote className="h-5 w-5 text-amber-600 dark:text-amber-400" />
        <AlertTitle className="font-semibold text-amber-900 dark:text-amber-200">Quote of the Day</AlertTitle>
        <AlertDescription className="text-amber-800 dark:text-amber-300">
          {dailyQuote ? `“${dailyQuote}”` : "Loading quote..."}
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {features.map((feature) => (
          <Link href={feature.href} key={feature.title} className="group">
            <Card className="h-full hover:border-primary/80 hover:shadow-lg transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{feature.title}</CardTitle>
                <div className={`p-2 rounded-lg ${feature.bgColor} dark:bg-opacity-20`}>
                    <feature.icon className={`h-5 w-5 ${feature.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
