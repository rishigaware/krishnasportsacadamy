"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export function FAQAccordion({ items = [] }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.id || idx}
            className="card-theme overflow-hidden !transform-none"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left"
              aria-expanded={isOpen}
            >
              <span
                className="font-semibold text-base sm:text-lg"
                style={{ color: "var(--theme-heading)" }}
              >
                {item.question}
              </span>
              <ChevronDown
                className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
                style={{ color: "var(--theme-primary)" }}
              />
            </button>
            {isOpen && (
              <div
                className="px-5 sm:px-6 pb-5 text-sm sm:text-base leading-relaxed border-t pt-4"
                style={{
                  borderColor: "var(--theme-border)",
                  color: "var(--theme-text)",
                }}
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
