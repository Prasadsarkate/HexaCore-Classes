"use client";

import { useEffect } from 'react';

interface PageMetaProps {
  title: string;
  description?: string;
  keywords?: string;
}

export default function PageMeta({ title, description, keywords }: PageMetaProps) {
  useEffect(() => {
    const fullTitle = `${title} | HexaCore Classes`;
    document.title = fullTitle;
    
    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', description);
    }

    if (keywords) {
      let metaKeywords = document.querySelector('meta[name="keywords"]');
      if (!metaKeywords) {
        metaKeywords = document.createElement('meta');
        metaKeywords.setAttribute('name', 'keywords');
        document.head.appendChild(metaKeywords);
      }
      metaKeywords.setAttribute('content', keywords);
    }
  }, [title, description, keywords]);

  return null; // This component does not render any visible UI
}
