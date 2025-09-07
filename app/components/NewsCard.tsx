"use client";
import React from "react";
import Image from "next/image";

interface NewsArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  image?: string;
  publishedAt?: string;
  source?: {
    name: string;
    url?: string;
  };
}

interface NewsCardProps {
  article: NewsArticle;
}

const NewsCard: React.FC<NewsCardProps> = ({ article }) => {
  return (
    <div className="border-b border-gray-200 py-3 last:border-b-0 text-black">
      {article.image && (
        <Image
          src={article.image}
          alt={article.title}
          width={400} 
          height={96} 
          className="w-full h-24 object-cover rounded mb-2"
          priority={false} 
        />
      )}
      <h3 className="text-sm font-semibold text-black mb-1">
        <a href={article.url} target="_blank" rel="noopener noreferrer">
          {article.title}
        </a>
      </h3>
      <p className="text-xs text-gray-600 mb-1">{article.description}</p>
      <div className="text-xs text-gray-500">
        {article.source?.name && <span>Source: {article.source.name}</span>}
        {article.publishedAt && (
          <span className="ml-2">
            | {new Date(article.publishedAt).toLocaleDateString()}
          </span>
        )}
      </div>
    </div>
  );
};

export default NewsCard;