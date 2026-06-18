// src/components/MarkdownContent.tsx
'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';

export default function MarkdownContent({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={{
        h2: ({ children, ...props }) => {
          const id =
            typeof children === 'string'
              ? children.toLowerCase().replace(/[^a-z0-9]+/g, '-')
              : '';
          return (
            <h2 id={id} {...props}>
              {children}
            </h2>
          );
        },
        h3: ({ children, ...props }) => {
          const id =
            typeof children === 'string'
              ? children.toLowerCase().replace(/[^a-z0-9]+/g, '-')
              : '';
          return (
            <h3 id={id} {...props}>
              {children}
            </h3>
          );
        },
        img: ({ src, alt, ...props }) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt || ''}
            className="rounded-2xl shadow-2xl my-12 border border-neutral-800 w-full"
            loading="lazy"
            {...props}
          />
        ),
        a: ({ children, href, ...props }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            {...props}
          >
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
