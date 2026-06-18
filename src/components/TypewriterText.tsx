'use client';

import { useState, useEffect } from 'react';

export default function TypewriterText() {
  const [charCounts, setCharCounts] = useState({ discover: 0, create: 0, revolutionize: 0 });

  const words = [
    { key: 'discover', text: 'Discover.', color: 'text-cyan-400', delay: 0 },
    { key: 'create', text: 'Create.', color: 'text-purple-400', delay: 500 },
    { key: 'revolutionize', text: 'Revolutionize.', color: 'text-orange-400', delay: 900 }
  ];

  useEffect(() => {
    words.forEach(word => {
      setTimeout(() => {
        const interval = setInterval(() => {
          setCharCounts(prev => {
            if (prev[word.key as keyof typeof prev] >= word.text.length) {
              clearInterval(interval);
              return prev;
            }
            return {
              ...prev,
              [word.key]: prev[word.key as keyof typeof prev] + 1
            };
          });
        }, 100);
      }, word.delay);
    });
  }, []);

  return (
    <div className="mb-10 min-h-[80px] flex items-center justify-center">
      <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6">
        {words.map(word => (
          <span key={word.key} className={`${word.color} font-black text-3xl md:text-5xl tracking-tight`}>
            {word.text.substring(0, charCounts[word.key as keyof typeof charCounts])}
            {charCounts[word.key as keyof typeof charCounts] < word.text.length && (
              <span className="animate-pulse">|</span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
};