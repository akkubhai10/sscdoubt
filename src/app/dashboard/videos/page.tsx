
'use client';

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { Youtube, UploadCloud, Video, X, Loader2, Film } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getVideos, getSubjects, getChapters, type Video as VideoType, type Chapter, type Subject } from "@/app/admin/actions";

interface EnrichedVideo extends VideoType {
    subjectName: string;
    chapterName: string;
    thumbnail: string;
    dataAiHint: string;
}

function getYouTubeThumbnail(url: string): string {
    let videoId;
    try {
        const urlObj = new URL(url);
        if (urlObj.hostname === 'youtu.be') {
            videoId = urlObj.pathname.slice(1);
        } else if (urlObj.hostname.includes('youtube.com')) {
            videoId = urlObj.searchParams.get('v');
            if (!videoId && url.includes('/embed/')) {
                const parts = url.split('/embed/');
                videoId = parts.length > 1 ? parts[1].split('?')[0] : null;
            }
        }
    } catch(e) {
        // Fallback for invalid URLs
        return 'https://placehold.co/600x400.png';
    }

    if (videoId) {
        return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    }
    return 'https://placehold.co/600x400.png';
}

function getYoutubeEmbedUrl(url: string, type: 'youtube-single' | 'youtube-playlist'): string {
    try {
        if (type === 'youtube-playlist') {
            const urlObj = new URL(url);
            const listId = urlObj.searchParams.get('list');
            return listId ? `https://www.youtube.com/embed/videoseries?list=${listId}` : url;
        }

        const videoId = getYouTubeThumbnail(url).split('/')[4];
        return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
    } catch (e) {
        return url;
    }
}


export default function VideoLecturesPage() {
    const [selectedVideo, setSelectedVideo] = useState<EnrichedVideo | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [allVideos, setAllVideos] = useState<EnrichedVideo[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            const [videos, subjects, chapters] = await Promise.all([getVideos(), getSubjects(), getChapters()]);
            
            const subjectMap = new Map(subjects.map(s => [s.id, s.name]));
            const chapterMap = new Map(chapters.map(c => [c.id, c.name]));

            const enrichedVideos = videos.map(video => ({
                ...video,
                subjectName: subjectMap.get(video.subjectId) || 'Unknown Subject',
                chapterName: chapterMap.get(video.chapterId) || 'Unknown Chapter',
                thumbnail: video.type.startsWith('youtube') ? getYouTubeThumbnail(video.url) : 'https://placehold.co/600x400.png',
                dataAiHint: 'video lesson'
            }));

            setAllVideos(enrichedVideos);
            setIsLoading(false);
        };
        fetchData();
    }, []);

    const groupedVideos = useMemo(() => {
        const data = {
            uploaded: {} as Record<string, Record<string, EnrichedVideo[]>>,
            'youtube-single': {} as Record<string, Record<string, EnrichedVideo[]>>,
            'youtube-playlist': {} as Record<string, Record<string, EnrichedVideo[]>>,
        };

        allVideos.forEach(video => {
            const group = data[video.type];
            if (!group) return;

            if (!group[video.subjectName]) {
                group[video.subjectName] = {};
            }
            if (!group[video.subjectName][video.chapterName]) {
                group[video.subjectName][video.chapterName] = [];
            }
            group[video.subjectName][video.chapterName].push(video);
        });

        return data;
    }, [allVideos]);

    const VideoCard = ({ video }: { video: EnrichedVideo }) => (
        <Card key={video.id} className="overflow-hidden group cursor-pointer" onClick={() => setSelectedVideo(video)}>
            <CardContent className="p-0">
                <div className="relative">
                    <Image src={video.thumbnail} alt={video.title} width={600} height={338} className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300" data-ai-hint={video.dataAiHint}/>
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <Youtube className="h-12 w-12 text-white" />
                    </div>
                </div>
                <div className="p-4">
                    <h3 className="font-semibold truncate">{video.title}</h3>
                    <p className="text-sm text-muted-foreground">{video.creator || "SSC Masters"}</p>
                </div>
            </CardContent>
        </Card>
    );

    const VideoSection = ({ data }: { data: Record<string, Record<string, EnrichedVideo[]>> }) => {
       if (Object.keys(data).length === 0) {
            return (
                <div className="text-center py-16 text-muted-foreground">
                    <Film className="mx-auto h-12 w-12 text-gray-300" />
                    <p className="mt-4 font-semibold">No Videos Found</p>
                    <p>Videos added from the Admin Panel will appear here.</p>
                </div>
            );
        }
        return (
            <Card>
                <CardContent className="p-0">
                    <Accordion type="multiple" className="w-full">
                        {Object.entries(data).map(([subject, chapters], subjectIndex) => (
                            <AccordionItem value={`subject-${subjectIndex}`} key={subject} className="px-6 border-b last:border-b-0">
                                <AccordionTrigger className="text-lg font-semibold">{subject}</AccordionTrigger>
                                <AccordionContent>
                                    <Accordion type="multiple" className="w-full">
                                        {Object.entries(chapters).map(([chapter, videos], chapterIndex) => (
                                            <AccordionItem value={`chapter-${chapterIndex}`} key={chapter} className="pl-4 border-none">
                                                <AccordionTrigger>{chapter}</AccordionTrigger>
                                                <AccordionContent className="pt-2">
                                                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                                        {videos.map((video) => <VideoCard key={video.id} video={video} />)}
                                                    </div>
                                                </AccordionContent>
                                            </AccordionItem>
                                        ))}
                                    </Accordion>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </CardContent>
            </Card>
        );
    }

  return (
    <>
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3">
            <div className="bg-rose-100 dark:bg-rose-900/50 p-2 rounded-md">
                <Youtube className="h-6 w-6 text-rose-600 dark:text-rose-400" />
            </div>
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Video Lectures</h1>
                <p className="text-muted-foreground">Learn visually from expert-curated content.</p>
            </div>
        </div>
        {isLoading ? (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        ) : (
        <Tabs defaultValue="youtube-videos">
            <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="uploaded">
                    <UploadCloud className="mr-2 h-4 w-4" />
                    Uploaded Lectures
                </TabsTrigger>
                <TabsTrigger value="youtube-videos">
                    <Video className="mr-2 h-4 w-4" />
                    Single YouTube Videos
                </TabsTrigger>
                <TabsTrigger value="youtube-playlists">
                    <Youtube className="mr-2 h-4 w-4" />
                    YouTube Playlists
                </TabsTrigger>
            </TabsList>
            <TabsContent value="uploaded" className="mt-4">
                <VideoSection data={groupedVideos.uploaded} />
            </TabsContent>
            <TabsContent value="youtube-videos" className="mt-4">
                <VideoSection data={groupedVideos['youtube-single']} />
            </TabsContent>
            <TabsContent value="youtube-playlists" className="mt-4">
                <VideoSection data={groupedVideos['youtube-playlist']} />
            </TabsContent>
        </Tabs>
        )}
      </div>
      
      <Dialog open={!!selectedVideo} onOpenChange={(isOpen) => !isOpen && setSelectedVideo(null)}>
        <DialogContent className="max-w-4xl p-0">
            {selectedVideo && (
                <>
                <DialogHeader className="p-4 border-b">
                    <DialogTitle>{selectedVideo.title}</DialogTitle>
                </DialogHeader>
                <div className="aspect-video bg-black">
                    {selectedVideo.type.startsWith('youtube') ? (
                         <iframe
                            className="w-full h-full"
                            src={getYoutubeEmbedUrl(selectedVideo.url, selectedVideo.type as 'youtube-single' | 'youtube-playlist')}
                            title={selectedVideo.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                        ></iframe>
                    ) : (
                         <video controls autoPlay className="w-full h-full" src={selectedVideo.url}>
                            Your browser does not support the video tag.
                        </video>
                    )}
                </div>
                </>
            )}
        </DialogContent>
      </Dialog>
    </>
  );
}
