"use client";

import React, { useState, useEffect } from 'react';
import { Linkedin, Facebook, Share2, Check } from 'lucide-react';

interface ShareButtonsProps {
    title: string;
    url?: string; // Optional, if not provided we'll use window.location.href
}

const ShareButtons: React.FC<ShareButtonsProps> = ({ title, url }) => {
    const [currentUrl, setCurrentUrl] = useState(url || '');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!url && typeof window !== 'undefined') {
            setCurrentUrl(window.location.href);
        }
    }, [url]);

    const handleShare = (platform: string) => {
        if (!currentUrl) return;

        const encodedUrl = encodeURIComponent(currentUrl);
        const encodedTitle = encodeURIComponent(title);

        let shareLink = '';

        switch (platform) {
            case 'twitter':
                shareLink = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
                break;
            case 'linkedin':
                // Using the feed endpoint which is often more reliable
                shareLink = `https://www.linkedin.com/feed/?shareActive=true&shareUrl=${encodedUrl}`;
                break;
            case 'facebook':
                shareLink = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
                break;
            case 'native':
                if (navigator.share) {
                    navigator.share({
                        title: title,
                        url: currentUrl,
                    }).catch(console.error);
                    return;
                } else {
                    // Fallback to copy to clipboard
                    navigator.clipboard.writeText(currentUrl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                    return;
                }
        }

        if (shareLink) {
            window.open(shareLink, '_blank', 'noopener,noreferrer');
        }
    };

    return (
        <div className="flex gap-2">
            <button
                onClick={() => handleShare('twitter')}
                className="p-2 rounded-full bg-neutral-900 border border-neutral-800 hover:border-cyan-500/50 hover:text-cyan-400 transition-all group"
                aria-label="Share on X (formerly Twitter)"
            >
                {/* X Logo SVG */}
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
            </button>
            <button
                onClick={() => handleShare('linkedin')}
                className="p-2 rounded-full bg-neutral-900 border border-neutral-800 hover:border-cyan-500/50 hover:text-cyan-400 transition-all"
                aria-label="Share on LinkedIn"
            >
                <Linkedin className="w-4 h-4" />
            </button>
            <button
                onClick={() => handleShare('facebook')}
                className="p-2 rounded-full bg-neutral-900 border border-neutral-800 hover:border-cyan-500/50 hover:text-cyan-400 transition-all"
                aria-label="Share on Facebook"
            >
                <Facebook className="w-4 h-4" />
            </button>
            <button
                onClick={() => handleShare('native')}
                className="p-2 rounded-full bg-neutral-900 border border-neutral-800 hover:border-cyan-500/50 hover:text-cyan-400 transition-all relative"
                aria-label="Share link"
            >
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Share2 className="w-4 h-4" />}
            </button>
        </div>
    );
};

export default ShareButtons;
