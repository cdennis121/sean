const shortDateFormatter = new Intl.DateTimeFormat('en-GB', {
  month: 'short',
  day: 'numeric',
});

const longDateFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  month: 'short',
  day: 'numeric',
});

function pad(value: number) {
  return `${value}`.padStart(2, '0');
}

export function getDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function getTimeString(date = new Date()) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function normalizeTimeInput(value: string) {
  const trimmed = value.trim();
  const match = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) {
    return getTimeString();
  }

  const hours = Math.max(0, Math.min(23, Number(match[1])));
  const minutes = Math.max(0, Math.min(59, Number(match[2])));
  return `${pad(hours)}:${pad(minutes)}`;
}

export function buildTimestamp(dateKey: string, time: string) {
  return new Date(`${dateKey}T${normalizeTimeInput(time)}:00`).toISOString();
}

export function formatEntryDateTime(timestamp: string) {
  return dateTimeFormatter.format(new Date(timestamp));
}

export function formatShortDate(dateKey: string) {
  return shortDateFormatter.format(new Date(`${dateKey}T12:00:00`));
}

export function formatLongDate(dateKey: string) {
  const today = getDateKey();
  const yesterday = getDateKey(new Date(Date.now() - 86400000));

  if (dateKey === today) {
    return 'Today';
  }

  if (dateKey === yesterday) {
    return 'Yesterday';
  }

  return longDateFormatter.format(new Date(`${dateKey}T12:00:00`));
}

export function getRecentDateKeys(days: number) {
  return Array.from({ length: days }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - index);
    return getDateKey(date);
  });
}
