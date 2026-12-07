"use client";

import { SearchIcon } from "lucide-react";

/** Search bar for encrypted vault threads, notes, and chat conversations. */
export function SearchInput() {
  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="flex w-full max-w-[600px]"
    >
      <div className="relative w-full">
        <input
          type="text"
          placeholder="Search vaults, secrets, and chats..."
          className="w-full pl-4 py-1.5 pr-4 text-sm rounded-l-full border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ring"
        />
      </div>
      <button
        type="submit"
        aria-label="Search"
        className="px-4 py-1.5 border border-l-0 rounded-r-full bg-muted/40 hover:bg-muted transition-colors"
      >
        <SearchIcon className="size-4" />
      </button>
    </form>
  );
}
