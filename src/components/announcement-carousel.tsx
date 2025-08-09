
'use client';

import * as React from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import type { announcements as AnnouncementType } from '@/lib/placeholder-data';

interface AnnouncementCarouselProps {
  announcements: typeof AnnouncementType;
}

export default function AnnouncementCarousel({ announcements }: AnnouncementCarouselProps) {
  const plugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  );

  return (
    <Carousel
      opts={{
        loop: true,
      }}
      plugins={[plugin.current]}
      className="w-full"
    >
      <CarouselContent>
        {announcements.map((announcement) => (
          <CarouselItem key={announcement.id}>
            <div className="p-1">
              <p className="font-semibold">{announcement.title}</p>
              <p className="text-sm text-muted-foreground">
                {announcement.content}
              </p>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="absolute left-[-1rem] top-1/2 -translate-y-1/2" />
      <CarouselNext className="absolute right-[-1rem] top-1/2 -translate-y-1/2" />
    </Carousel>
  );
}
