// 글자를 입력해 목록을 좁혀 고르는 콤보박스
"use client";
import React, { useEffect, useRef, useState } from "react";
import { Option } from "@/lib/member";

interface SearchSelectProps {
  id: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}

const inputClass = "h-11 w-full rounded-lg border border-gray-300 bg-transparent py-2.5 pl-4 pr-9 text-sm text-gray-800 shadow-theme-xs placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";
const normalize = (text: string) => text.replace(/\s/g, "").toLowerCase();

export default function SearchSelect({ id, value, options, onChange }: SearchSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  // 목록에서 사라진 값은 저장할 때 지워지지 않도록 그대로 보여준다.
  const selected = options.find((o) => o.value === value)?.label ?? (value ? `${value} (목록에 없음)` : "");
  const matches = options.filter((o) => normalize(o.label).includes(normalize(query)));
  const items = query ? matches : [{ value: "", label: "선택" }, ...matches];

  useEffect(() => {
    if (isOpen) listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [isOpen, active]);

  const open = () => {
    if (isOpen) return;
    setQuery("");
    setActive(Math.max(0, options.findIndex((o) => o.value === value) + 1));
    setIsOpen(true);
  };

  const choose = (next: string) => {
    onChange(next);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return; // 한글 조합 중의 키 입력은 무시한다.
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) return open();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((prev) => Math.min(Math.max(prev + step, 0), items.length - 1));
    } else if (e.key === "Enter" && isOpen) {
      e.preventDefault();
      if (items[active]) choose(items[active].value);
    } else if (e.key === "Escape" && isOpen) {
      // 목록만 닫고 팝업은 유지한다.
      e.preventDefault();
      e.nativeEvent.stopImmediatePropagation();
      setIsOpen(false);
    }
  };

  return (
    <div className="relative">
      <input
        id={id}
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={`${id}-list`}
        autoComplete="off"
        className={inputClass}
        value={isOpen ? query : selected}
        placeholder={isOpen ? selected || "검색어를 입력하세요." : "선택"}
        onFocus={open}
        onClick={open}
        onBlur={() => setIsOpen(false)}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">▼</span>
      {isOpen && (
        <ul
          id={`${id}-list`}
          role="listbox"
          ref={listRef}
          className="absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-theme-lg dark:border-gray-700 dark:bg-gray-900"
          onMouseDown={(e) => e.preventDefault()}
        >
          {items.map((item, index) => (
            <li
              key={item.value}
              role="option"
              aria-selected={item.value === value}
              className={`cursor-pointer px-4 py-2 text-sm text-gray-800 dark:text-white/90 ${index === active ? "bg-brand-50 dark:bg-brand-500/15" : ""}`}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(item.value)}
            >
              {item.label}
            </li>
          ))}
          {items.length === 0 && <li className="px-4 py-2 text-sm text-gray-500">검색 결과가 없습니다.</li>}
        </ul>
      )}
    </div>
  );
}
