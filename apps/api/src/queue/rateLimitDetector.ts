import {RateLimitInfo} from './queue.models';

const LIMIT_MESSAGE_MAX_CHARS = 500;
const FIVE_HOURS_MS = 5 * 60 * 60 * 1000;
const SECONDS_TO_MS = 1000;
const NOON_HOUR = 12;
const RESET_HOUR_WINDOWS = [5, 10, 15, 20] as const;

// Cobre variações do CLI: "hit your limit", "hit your 5-hour limit", "hit your weekly limit"
const HIT_LIMIT_PATTERN = /hit your (?:[\w-]+ ){0,3}limit/i;

const RATE_LIMIT_PATTERNS: readonly RegExp[] = [
  HIT_LIMIT_PATTERN,
  /usage limit reached/i,
  /rate limit exceeded/i,
  /too many requests/i,
  /quota exceeded/i,
  /limit exceeded/i,
  /out of usage credits/i,
];

const USAGE_LIMIT_PATTERN = /usage limit reached\|(\d+)/i;
const RESET_DATE_TEXT_PATTERN = /resets\s+(\w+\s+\d+)\s+at\s+(\d+(?::\d+)?)(am|pm)/i;
const RESET_TIME_TEXT_PATTERN = /resets\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i;
const ISO_DATE_PATTERN = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?/g;

function findLatestISODate(output: string): Date | null {
  const times = (output.match(ISO_DATE_PATTERN) ?? [])
    .map(text => new Date(text).getTime())
    .filter(time => !isNaN(time));
  return times.length > 0 ? new Date(Math.max(...times)) : null;
}

function parseResetDateText(output: string): Date | null {
  const match = RESET_DATE_TEXT_PATTERN.exec(output);
  if (!match) return null;
  const year = new Date().getFullYear();
  const period = match[3] ?? 'AM';
  const parsed = new Date(`${match[1]}, ${year} ${match[2]}:00 ${period.toUpperCase()}`);
  return isNaN(parsed.getTime()) ? null : parsed;
}

// "resets 2:50pm": só o horário, no fuso local da máquina (o mesmo usado pelo CLI)
function parseResetTimeText(output: string): Date | null {
  const match = RESET_TIME_TEXT_PATTERN.exec(output);
  if (!match) return null;
  const [, hourText = '', minuteText = '0', period = ''] = match;
  const afternoonOffset = period.toLowerCase() === 'pm' ? NOON_HOUR : 0;
  const reset = new Date();
  reset.setHours((Number(hourText) % NOON_HOUR) + afternoonOffset, Number(minuteText), 0, 0);
  if (reset <= new Date()) reset.setDate(reset.getDate() + 1);
  return reset;
}

function estimateResetTime(): Date {
  const now = new Date();
  const hour = now.getHours();
  const next = new Date(now);
  const nextHour = RESET_HOUR_WINDOWS.find(h => hour < h);
  if (nextHour !== undefined) {
    next.setHours(nextHour, 0, 0, 0);
  } else {
    next.setDate(next.getDate() + 1);
    next.setHours(0, 0, 0, 0);
  }
  if (next <= now) next.setTime(next.getTime() + FIVE_HOURS_MS);
  return next;
}

function extractResetTime(output: string): Date {
  const match = USAGE_LIMIT_PATTERN.exec(output);
  if (match?.[1]) return new Date(parseInt(match[1], 10) * SECONDS_TO_MS);
  const resetText = parseResetDateText(output) ?? parseResetTimeText(output);
  if (resetText) return resetText;
  const latest = findLatestISODate(output);
  if (latest) return new Date(latest.getTime() + FIVE_HOURS_MS);
  return estimateResetTime();
}

export function detectRateLimit(output: string): RateLimitInfo {
  const isRateLimited = RATE_LIMIT_PATTERNS.some(pattern => pattern.test(output));
  if (!isRateLimited) return {isRateLimited, resetTime: null, limitMessage: '', timestamp: null};
  return {
    isRateLimited,
    resetTime: extractResetTime(output),
    limitMessage: output.trim().substring(0, LIMIT_MESSAGE_MAX_CHARS),
    timestamp: new Date(),
  };
}
