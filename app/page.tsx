"use client";

import { useState, useCallback, useMemo } from "react";
import Navbar from "./components/Navbar";
import dynamic from "next/dynamic"; // Import dynamic for client-side rendering
import NewsCard from "./components/NewsCard";

// TypeScript interfaces for type safety
interface Source {
  name: string;
  url: string;
}

interface Article {
  id: string;
  title: string;
  description: string;
  url: string;
  image?: string;
  publishedAt?: string;
  source?: Source;
}

// In-memory cache to avoid redundant API calls
const cache: { [key: string]: { articles: Article[]; timestamp: number } } = {};
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes for better caching

// Country code mapping for GNews API
const countryCodeMap: { [key: string]: string } = {
  argentina: "ar",
  australia: "au",
  austria: "at",
  belgium: "be",
  brazil: "br",
  bulgaria: "bg",
  canada: "ca",
  china: "cn",
  colombia: "co",
  cuba: "cu",
  "czech republic": "cz",
  egypt: "eg",
  france: "fr",
  germany: "de",
  greece: "gr",
  "hong kong": "hk",
  hungary: "hu",
  india: "in",
  indonesia: "id",
  ireland: "ie",
  israel: "il",
  italy: "it",
  japan: "jp",
  latvia: "lv",
  lithuania: "lt",
  malaysia: "my",
  mexico: "mx",
  morocco: "ma",
  netherlands: "nl",
  "new zealand": "nz",
  nigeria: "ng",
  norway: "no",
  philippines: "ph",
  poland: "pl",
  portugal: "pt",
  romania: "ro",
  russia: "ru",
  "saudi arabia": "sa",
  serbia: "rs",
  singapore: "sg",
  slovakia: "sk",
  slovenia: "si",
  "south africa": "za",
  "south korea": "kr",
  sweden: "se",
  switzerland: "ch",
  taiwan: "tw",
  thailand: "th",
  turkey: "tr",
  uae: "ae",
  ukraine: "ua",
  "united kingdom": "gb",
  "united states": "us",
  venezuela: "ve",
};

// Debounce utility with explicit typing for fetchNews
type FetchNewsFn = (country: string, category: string) => Promise<Article[]>;
const debounce = (func: FetchNewsFn, wait: number): FetchNewsFn => {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<FetchNewsFn>): Promise<Article[]> => {
    return new Promise((resolve, reject) => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        try {
          resolve(func(...args));
        } catch (error) {
          reject(error);
        }
      }, wait);
    });
  };
};

// Dynamically import Map component to disable SSR
const Map = dynamic(() => import("./components/Map"), {
  ssr: false, // Disable server-side rendering
});

export default function Page() {
  const [category, setCategory] = useState("general");
  const [place, setPlace] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Integrated fetchNews function
  const fetchNews = useCallback(async (country: string, category: string): Promise<Article[]> => {
    // Map country name to GNews country code
    const countryCode = countryCodeMap[country.toLowerCase()] || country.toLowerCase();
    const cacheKey = `${countryCode}_${category}`;
    const cached = cache[cacheKey];

    console.log(`Checking cache for key: ${cacheKey}`);

    // Return cached data if still valid
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log(`Returning cached data for ${cacheKey}`);
      return cached.articles;
    }

    try {
      console.log(`Fetching news for country: ${countryCode}, category: ${category}`);
      const res = await fetch(
        `https://gnews.io/api/v4/top-headlines?country=${countryCode}&topic=${category}&apikey=${process.env.NEXT_PUBLIC_GNEWS_API_KEY || "03f4a0e4eab0d75c905d4b0e859cdfba"}`
      );

      if (!res.ok) {
        throw new Error(`Failed to fetch news: ${res.statusText}`);
      }

      const data = await res.json();

      if (!data.articles || !Array.isArray(data.articles)) {
        throw new Error("Invalid API response format");
      }

      const articles: Article[] = data.articles.map((article: Partial<Article>) => ({
        id: article.id || `${article.url || "unknown"}-${Date.now()}`,
        title: article.title || "No title available",
        description: article.description || "No description available",
        url: article.url || "#",
        image: article.image || "/placeholder.jpg",
        publishedAt: article.publishedAt || new Date().toISOString(),
        source: {
          name: article.source?.name || "Unknown Source",
          url: article.source?.url || "#",
        },
      }));

      // Store in cache
      cache[cacheKey] = { articles, timestamp: Date.now() };
      console.log(`Cached new data for ${cacheKey}`);

      return articles;
    } catch (error) {
      console.error("Error fetching news:", error);
      setError(`Failed to fetch news for ${country}. Please try another country.`);
      return [];
    }
  }, []);

  // Memoize debouncedFetchNews to stabilize the function reference
  const debouncedFetchNews = useMemo(
    () => debounce(fetchNews, 500),
    [fetchNews]
  );

  const handlePlaceClick = useCallback(
    async (country: string) => {
      const countryCode = countryCodeMap[country.toLowerCase()] || country.toLowerCase();
      setPlace(country); // Keep original country name for display
      setArticles([]); // Clear articles immediately
      setError(null);
      setLoading(true);

      // Clear cache for this country only
      const cacheKey = `${countryCode}_${category}`;
      delete cache[cacheKey];
      console.log(`Cleared cache for ${cacheKey}`);

      try {
        const data = await debouncedFetchNews(countryCode, category);
        setArticles(data);
      } finally {
        setLoading(false);
      }
    },
    [category, debouncedFetchNews]
  );

  const handleCategoryChange = useCallback(
    async (newCategory: string) => {
      setCategory(newCategory);
      if (place) {
        const countryCode = countryCodeMap[place.toLowerCase()] || place.toLowerCase();
        setArticles([]); // Clear articles immediately
        setError(null);
        setLoading(true);

        // Clear cache for this country and category
        const cacheKey = `${countryCode}_${newCategory}`;
        delete cache[cacheKey];
        console.log(`Cleared cache for ${cacheKey}`);

        try {
          const data = await debouncedFetchNews(countryCode, newCategory);
          setArticles(data);
        } finally {
          setLoading(false);
        }
      }
    },
    [place, debouncedFetchNews]
  );

  return (
    <div style={{ position: "relative" }}>
      <Navbar onCategoryChange={handleCategoryChange} />
      <Map onPlaceClick={handlePlaceClick} />

      {(articles.length > 0 || loading || error) && (
        <div
          style={{
            position: "fixed",
            top: "20px",
            right: "20px",
            background: "white",
            border: "1px solid black",
            padding: "10px",
            width: "300px",
            zIndex: 1000,
            maxHeight: "80vh",
            overflowY: "auto",
            boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
          }}
        >
          <h2 className="font-bold mb-2 text-black">
            {place ? `${place} News (${category})` : "Select a country"}
          </h2>
          {loading && <p>Loading news...</p>}
          {error && <p className="text-red-500">{error}</p>}
          {!loading && articles.length === 0 && !error && place && (
            <p>No news available for {place} in {category}.</p>
          )}
          {articles.map((article, i) => (
            <NewsCard key={article.id || i} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}