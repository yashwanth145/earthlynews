"use client";
import { useState } from "react";

export default function Navbar({ onCategoryChange }: { onCategoryChange: (cat: string) => void }) {
  const [selected, setSelected] = useState("general");
  const categories = ["general", "technology", "sports", "health", "business", "science", "entertainment"];

  return (
    <nav className="flex gap-4 p-4 bg-gray-800 text-white">
      {categories.map((cat) => (
        <button
          key={cat}
          className={`px-3 py-1 rounded ${selected === cat ? "bg-blue-500" : "bg-gray-600"}`}
          onClick={() => {
            setSelected(cat);
            onCategoryChange(cat);
          }}
        >
          {cat}
        </button>
      ))}
    </nav>
  );
}
