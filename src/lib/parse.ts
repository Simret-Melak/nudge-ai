/**
 * AI organizer — local smart parser.
 *
 * Reads messy text, extracts due dates (via chrono-node), and suggests priority.
 * Keep this isolated so you can later swap it for a real LLM call
 * (see /api/parse which already falls back here when OPENAI_API_KEY is missing).
 */

import * as chrono from "chrono-node";
import type { Priority } from "./types";

export type ParsedTask = {
  title: string;
  dueDate: string | null;
  priority: Priority;
};

/** Parse one or many lines of messy task text. */
export function parseTaskText(raw: string): ParsedTask[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(parseSingleLine);
}

/** Parse a single task line into title + due date + priority. */
export function parseSingleLine(line: string): ParsedTask {
  const priority = guessPriority(line);
  const { title, dueDate } = extractDueDate(line);

  // Strip leftover priority cue words from the cleaned title
  const cleanedTitle = stripPriorityWords(title).trim() || line.trim();

  return {
    title: cleanedTitle,
    dueDate,
    priority,
  };
}

function extractDueDate(line: string): { title: string; dueDate: string | null } {
  const results = chrono.parse(line, new Date(), { forwardDate: true });
  if (results.length === 0) {
    return { title: cleanTitle(line), dueDate: null };
  }

  const match = results[0];
  const date = match.start.date();

  // If chrono only found a date (no time), keep noon so "today" isn't midnight
  if (!match.start.isCertain("hour")) {
    date.setHours(12, 0, 0, 0);
  }

  // Remove the date phrase from the title (e.g. "by Friday", "tomorrow at 6:30pm")
  const withoutDate =
    line.slice(0, match.index).trim() +
    " " +
    line.slice(match.index + match.text.length).trim();

  return {
    title: cleanTitle(withoutDate),
    dueDate: date.toISOString(),
  };
}

function guessPriority(text: string): Priority {
  const lower = text.toLowerCase();

  // Stronger cues first
  if (
    /\bmost important\b/.test(lower) ||
    /\burgent\b/.test(lower) ||
    /\bimportant\b/.test(lower) ||
    /\basap\b/.test(lower) ||
    /\bcritical\b/.test(lower) ||
    /\bhigh priority\b/.test(lower)
  ) {
    return "High";
  }

  if (/\blow priority\b/.test(lower) || /\bwhenever\b/.test(lower) || /\bnot urgent\b/.test(lower)) {
    return "Low";
  }

  return "Medium";
}

function stripPriorityWords(title: string): string {
  return title
    .replace(/\bmost important\b/gi, "")
    .replace(/\bhigh priority\b/gi, "")
    .replace(/\blow priority\b/gi, "")
    .replace(/\bnot urgent\b/gi, "")
    .replace(/\burgent\b/gi, "")
    .replace(/\bimportant\b/gi, "")
    .replace(/\bcritical\b/gi, "")
    .replace(/\basap\b/gi, "")
    .replace(/\bwhenever\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s\-–—:,]+|[\s\-–—:,]+$/g, "");
}

function cleanTitle(text: string): string {
  return text
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s\-–—:,]+|[\s\-–—:,]+$/g, "")
    .trim();
}
