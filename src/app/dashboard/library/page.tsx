
'use client';

import { useState, useEffect } from 'react';
import { Library, FileText, Download, ExternalLink, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getPdfsGroupedBySubject, type GroupedPdfs } from '@/app/admin/actions';

function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}


export default function PdfLibraryPage() {
    const [libraryData, setLibraryData] = useState<GroupedPdfs>({});
    const [isLoading, setIsLoading] = useState(true);
    const [activeSubject, setActiveSubject] = useState<string | null>(null);


    useEffect(() => {
        const fetchPdfs = async () => {
            setIsLoading(true);
            const data = await getPdfsGroupedBySubject();
            setLibraryData(data);
            if (Object.keys(data).length > 0) {
                setActiveSubject(Object.keys(data)[0]);
            }
            setIsLoading(false);
        };
        fetchPdfs();
    }, []);

    const openPdfInNewTab = (url: string) => {
        window.open(url, '_blank', 'noopener,noreferrer');
    };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-md">
            <Library className="h-6 w-6 text-green-600 dark:text-green-400" />
        </div>
        <div>
            <h1 className="text-3xl font-bold tracking-tight">PDF Library</h1>
            <p className="text-muted-foreground">Your centralized hub for all study materials.</p>
        </div>
      </div>

       <Card>
            <CardContent className="p-0">
                {isLoading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : Object.keys(libraryData).length === 0 ? (
                    <div className="text-center py-16 text-muted-foreground">
                        <FileText className="mx-auto h-12 w-12 text-gray-300" />
                        <p className="mt-4 font-semibold">No PDFs Found</p>
                        <p>PDFs added from the Admin Panel will appear here.</p>
                    </div>
                ) : (
                    <Tabs value={activeSubject || ''} onValueChange={setActiveSubject}>
                        <div className="p-4 border-b">
                            <TabsList>
                                {Object.keys(libraryData).map(subject => (
                                    <TabsTrigger key={subject} value={subject}>{subject}</TabsTrigger>
                                ))}
                            </TabsList>
                        </div>
                        {Object.entries(libraryData).map(([subject, chapters]) => (
                            <TabsContent key={subject} value={subject} className="m-0">
                                <Accordion type="single" collapsible className="w-full">
                                    {Object.entries(chapters).map(([chapter, pdfs], index) => (
                                        <AccordionItem value={`item-${index}`} key={chapter} className="px-6 last:border-b-0">
                                            <AccordionTrigger>{chapter}</AccordionTrigger>
                                            <AccordionContent>
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead>Title</TableHead>
                                                            <TableHead className="hidden sm:table-cell">File Size</TableHead>
                                                            <TableHead className="text-right">Action</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {pdfs.map(pdf => (
                                                            <TableRow key={pdf.id}>
                                                                <TableCell>
                                                                    <div className="flex items-center gap-2">
                                                                        <FileText className="h-4 w-4 text-muted-foreground" />
                                                                        <span className="font-medium">{pdf.title}</span>
                                                                    </div>
                                                                </TableCell>
                                                                <TableCell className="hidden sm:table-cell">{formatBytes(pdf.size)}</TableCell>
                                                                <TableCell className="text-right">
                                                                    <Button variant="outline" size="sm" onClick={() => openPdfInNewTab(pdf.url)}>
                                                                        <ExternalLink className="mr-2 h-4 w-4" />
                                                                        View PDF
                                                                    </Button>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))}
                                </Accordion>
                            </TabsContent>
                        ))}
                    </Tabs>
                )}
            </CardContent>
        </Card>
    </div>
  );
}
