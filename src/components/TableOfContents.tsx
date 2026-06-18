"use client";

import React, { useEffect, useState } from "react";

interface Heading {
    id: string;
    text: string;
    level: number;
}

export default function TableOfContents({ headings }: { headings: Heading[] }) {
    const [activeId, setActiveId] = useState<string>("");

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveId(entry.target.id);
                    }
                });
            },
            { rootMargin: "-100px 0px -60% 0px" }
        );

        headings.forEach((heading) => {
            const element = document.getElementById(heading.id);
            if (element) observer.observe(element);
        });

        return () => observer.disconnect();
    }, [headings]);

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        const element = document.getElementById(id);
        if (element) {
            // Offset for sticky header if needed, though scroll-margin-top in CSS is better
            const y = element.getBoundingClientRect().top + window.scrollY - 100;
            window.scrollTo({ top: y, behavior: "smooth" });
            setActiveId(id);
        }
    };

    if (headings.length === 0) return null;

    return (
        <div className="hidden lg:block">
            <h3 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">
                In this article
            </h3>
            <ul className="space-y-3 text-sm border-l border-neutral-800 pl-4">
                {headings.map((heading) => (
                    <li
                        key={heading.id}
                        className={`transition-all duration-200 ${activeId === heading.id
                                ? "text-cyan-400 border-l-2 border-cyan-400 -ml-[17px] pl-4 font-medium"
                                : "text-neutral-500 hover:text-neutral-300 cursor-pointer"
                            }`}
                    >
                        <a
                            href={`#${heading.id}`}
                            onClick={(e) => handleClick(e, heading.id)}
                            className="block"
                        >
                            {heading.text}
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
}
