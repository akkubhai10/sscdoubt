
'use client';

import { useState, useEffect } from 'react';
import { Newspaper, FileText, ExternalLink, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getNewspapers, type Newspaper as NewspaperType } from '@/app/admin/actions';
import { format } from 'date-fns';

function formatBytes(bytes: number, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}


export default function DailyNewspaperPage() {
    const [newspapers, setNewspapers] = useState<NewspaperType[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchNewspapers = async () => {
            setIsLoading(true);
            const data = await getNewspapers();
            setNewspapers(data);
            setIsLoading(false);
        };
        fetchNewspapers();
    }, []);

    const openPdfInNewTab = (url: string) => {
        window.open(url, '_blank', 'noopener,noreferrer');
    };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-md">
            <Newspaper className="h-6 w-6 text-blue-600 dark:text-blue-400" />
        </div>
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Daily Newspaper</h1>
            <p className="text-muted-foreground">Stay updated with important news analysis.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>Recent Uploads</CardTitle>
            <CardDescription>Read the daily newspaper analysis PDFs directly in your browser.</CardDescription>
        </CardHeader>
        <CardContent>
            {isLoading ? (
                <div className="flex justify-center items-center h-48">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : newspapers.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                    <Newspaper className="mx-auto h-12 w-12 text-gray-300" />
                    <p className="mt-4 font-semibold">No Newspapers Found</p>
                    <p>Newspapers added from the Admin Panel will appear here.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {newspapers.map((newspaper) => (
                        <div key={newspaper.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-lg border bg-background hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-3 mb-2 sm:mb-0">
                                <FileText className="h-5 w-5 text-primary" />
                                <div>
                                    <p className="font-semibold">{newspaper.name}</p>
                                    <p className="text-sm text-muted-foreground">{format(newspaper.date, 'PPP')} • {formatBytes(newspaper.size)}</p>
                                </div>
                            </div>
                            <Button onClick={() => openPdfInNewTab(newspaper.url)}>
                                <ExternalLink className="mr-2 h-4 w-4" />
                                View PDF
                            </Button>
                        </div>
                    ))}
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
