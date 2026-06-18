// src/components/SocialMediaCarousel.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronRight,
  Instagram,
  Linkedin,
  Youtube,
  ExternalLink,
  Heart,
  MessageCircle,
  Mail
} from 'lucide-react';

type SocialPost = {
  id: string;
  platform: string;
  username: string;
  postUrl: string;
  imageUrl: string | null;
  caption: string;
  likes: string;
  comments: string;
};

const getPlatformConfig = (platform: string) => {
  const configs: Record<string, { icon: any, gradient: string }> = {
    'INSTAGRAM': { icon: Instagram, gradient: 'from-pink-500 to-purple-600' },
    'LINKEDIN': { icon: Linkedin, gradient: 'from-blue-600 to-blue-800' },
    'YOUTUBE': { icon: Youtube, gradient: 'from-red-600 to-red-800' },
    'TWITTER': { icon: Instagram, gradient: 'from-sky-500 to-blue-600' },
    'FACEBOOK': { icon: Instagram, gradient: 'from-blue-600 to-indigo-700' }
  };
  return configs[platform] || { icon: Instagram, gradient: 'from-gray-500 to-gray-700' };
};

export default function SocialMediaCarousel({ posts }: { posts: SocialPost[] }) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScrollButtons = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 400;
      const newScrollLeft = direction === 'left' 
        ? scrollContainerRef.current.scrollLeft - scrollAmount
        : scrollContainerRef.current.scrollLeft + scrollAmount;
      
      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    checkScrollButtons();
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', checkScrollButtons);
      return () => container.removeEventListener('scroll', checkScrollButtons);
    }
  }, []);

  return (
    <div className="relative mb-12">
      {/* Left Scroll Button */}
      {canScrollLeft && (
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-neutral-900/95 border border-neutral-800 hover:border-cyan-500/50 hover:bg-neutral-800 backdrop-blur-sm flex items-center justify-center transition-all group shadow-xl"
        >
          <ChevronRight className="w-6 h-6 text-neutral-400 group-hover:text-cyan-400 rotate-180 transition-colors" />
        </button>
      )}

      {/* Right Scroll Button */}
      {canScrollRight && (
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-neutral-900/95 border border-neutral-800 hover:border-cyan-500/50 hover:bg-neutral-800 backdrop-blur-sm flex items-center justify-center transition-all group shadow-xl"
        >
          <ChevronRight className="w-6 h-6 text-neutral-400 group-hover:text-cyan-400 transition-colors" />
        </button>
      )}

      {/* Scrollable Cards */}
      <div 
        ref={scrollContainerRef}
        className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {posts.map((post, idx) => {
          const config = getPlatformConfig(post.platform);
          const Icon = config.icon;
          
          return (
            <a 
              key={post.id}
              href={post.postUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative bg-neutral-900/50 border border-neutral-800 hover:border-cyan-500/50 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_30px_-5px_rgba(6,182,212,0.15)] flex-shrink-0 w-80"
            >
              {/* Image */}
              <div className="relative h-80 overflow-hidden">
                <img 
                  src={post.imageUrl || 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&h=400&fit=crop'} 
                  alt={post.platform}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"></div>
                
                {/* Platform badge */}
                <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-full bg-gradient-to-r ${config.gradient} flex items-center gap-2`}>
                  <Icon className="w-4 h-4 text-white" />
                  <span className="text-xs font-bold text-white uppercase">{post.platform}</span>
                </div>

                {/* External link icon */}
                <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ExternalLink className="w-4 h-4 text-white" />
                </div>

                {/* Content Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${config.gradient} flex items-center justify-center`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-white font-semibold text-sm">{post.username}</span>
                  </div>

                  <p className="text-neutral-200 text-sm mb-4 line-clamp-2">
                    {post.caption}
                  </p>

                  {/* Engagement metrics */}
                  <div className="flex items-center gap-4 text-neutral-300 text-xs">
                    <div className="flex items-center gap-1">
                      <Heart className="w-4 h-4" />
                      <span>{post.likes}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle className="w-4 h-4" />
                      <span>{post.comments}</span>
                    </div>
                  </div>
                </div>
              </div>
            </a>
          );
        })}
      </div>

      {/* Gradient Fade Edges */}
      <div className="absolute top-0 left-0 w-20 h-full bg-gradient-to-r from-[#0a0a0a] to-transparent pointer-events-none"></div>
      <div className="absolute top-0 right-0 w-20 h-full bg-gradient-to-l from-[#0a0a0a] to-transparent pointer-events-none"></div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}