
'use client';

import { useState, useEffect } from "react";
import Image from "next/image";
import { Card } from "./ui/card";

const ads = [
    {
        imageUrl: 'https://placehold.co/900x120.png',
        alt: 'Ad 1: Premium features',
        link: '/dashboard/premium',
        dataAiHint: 'advertisement banner'
    },
    {
        imageUrl: 'https://placehold.co/900x120.png',
        alt: 'Ad 2: New test series',
        link: '/dashboard/quizzes',
        dataAiHint: 'sale discount'
    },
    {
        imageUrl: 'https://placehold.co/900x120.png',
        alt: 'Ad 3: Check out our vocabulary builder',
        link: '/dashboard/vocabulary',
        dataAiHint: 'promotional offer'
    },
];

export function BannerAd() {
    const [currentAdIndex, setCurrentAdIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentAdIndex((prevIndex) => (prevIndex + 1) % ads.length);
        }, 5000); // Change ad every 5 seconds

        return () => clearInterval(interval);
    }, []);

    const currentAd = ads[currentAdIndex];

  return (
    <a href={currentAd.link} target="_blank" rel="noopener noreferrer" className="block">
        <Card className="overflow-hidden">
            <Image
                src={currentAd.imageUrl}
                alt={currentAd.alt}
                width={900}
                height={120}
                className="w-full h-auto object-cover"
                data-ai-hint={currentAd.dataAiHint}
            />
        </Card>
    </a>
  );
}
