// components/News.ts

interface Source {
  name: string;
  url: string;
}

interface Article {
  id: string;
  title: string;
  description: string;
  url: string;
  image: string;
  publishedAt: string;
  source: Source;
}

interface NewsResponse {
  articles: Article[];
}

export async function fetchNews(country: string, category: string) {
  try {
    const res = await fetch(
      `https://gnews.io/api/v4/top-headlines?country=${country}&topic=${category}&apikey=03f4a0e4eab0d75c905d4b0e859cdfba`
    );

    if (!res.ok) {
      throw new Error(`Failed to fetch news: ${res.statusText}`);
    }

    const data: NewsResponse = await res.json();
    // Normalize API response
    return data.articles.map((article: Article) => ({
      id: article.id,
      title: article.title,
      description: article.description,
      url: article.url,
      image: article.image,
      publishedAt: article.publishedAt,
      source: {
        name: article.source?.name,
        url: article.source?.url,
      },
    }));
  } catch (error) {
    console.error("Error fetching news:", error);
    return [];
  }
}