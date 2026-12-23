import { WeddingEvent, weddingConfig } from '../config/weddingConfig';

function toICSDate(dateISO: string, time24: string): string {
  const cleanDate = dateISO.replace(/-/g, '');
  const cleanTime = time24.replace(':', '') + '00';
  return `${cleanDate}T${cleanTime}`;
}

function escapeICS(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/** Proper RFC 5545 VTIMEZONE block for Asia/Kolkata (IST, UTC+05:30, no DST) */
const IST_VTIMEZONE = [
  'BEGIN:VTIMEZONE',
  'TZID:Asia/Kolkata',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:+0530',
  'TZOFFSETTO:+0530',
  'TZNAME:IST',
  'DTSTART:19700101T000000',
  'END:STANDARD',
  'END:VTIMEZONE',
];

function triggerDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildEventBlock(event: WeddingEvent): string[] {
  const couple = `${weddingConfig.bride.firstName} & ${weddingConfig.groom.firstName}`;
  const summary = `${event.title} — ${couple} Wedding`;
  const description = `${event.description}\n\nDress Code: ${event.dressCode}\n${weddingConfig.hashtag}`;
  const location = `${event.venue}, ${event.address}`;

  return [
    'BEGIN:VEVENT',
    `UID:${event.id}-${weddingConfig.weddingYear}@wedding-invite`,
    `DTSTART;TZID=Asia/Kolkata:${toICSDate(event.dateISO, event.startTime24)}`,
    `DTEND;TZID=Asia/Kolkata:${toICSDate(event.dateISO, event.endTime24)}`,
    `SUMMARY:${escapeICS(summary)}`,
    `DESCRIPTION:${escapeICS(description)}`,
    `LOCATION:${escapeICS(location)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
  ];
}

export function downloadEventICS(event: WeddingEvent): void {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...IST_VTIMEZONE,
    ...buildEventBlock(event),
    'END:VCALENDAR',
  ].join('\r\n');

  triggerDownload(`${weddingConfig.bride.firstName.toLowerCase()}-${event.id}.ics`, ics);
}

export function downloadAllEventsICS(): void {
  const eventBlocks = weddingConfig.events.flatMap((event) => buildEventBlock(event));

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...IST_VTIMEZONE,
    ...eventBlocks,
    'END:VCALENDAR',
  ].join('\r\n');

  triggerDownload(
    `${weddingConfig.bride.firstName.toLowerCase()}-${weddingConfig.groom.firstName.toLowerCase()}-wedding.ics`,
    ics
  );
}

export function getGoogleCalendarUrl(event?: WeddingEvent): string {
  const couple = `${weddingConfig.bride.firstName} & ${weddingConfig.groom.firstName}`;
  if (event) {
    const start = toICSDate(event.dateISO, event.startTime24);
    const end = toICSDate(event.dateISO, event.endTime24);
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `${event.title} — ${couple} Wedding`,
      dates: `${start}/${end}`,
      details: `${event.description}\nDress Code: ${event.dressCode}\n${weddingConfig.hashtag}`,
      location: `${event.venue}, ${event.address}`,
      ctz: 'Asia/Kolkata',
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  const first = weddingConfig.events[0];
  const last = weddingConfig.events[weddingConfig.events.length - 1];
  const start = toICSDate(first.dateISO, first.startTime24);
  const end = toICSDate(last.dateISO, last.endTime24);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${couple} — Wedding Celebrations`,
    dates: `${start}/${end}`,
    details: `${weddingConfig.welcomeNote}\n${weddingConfig.hashtag}`,
    location: `${weddingConfig.venueSummary}, ${weddingConfig.venueFullAddress}`,
    ctz: 'Asia/Kolkata',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Reliable clipboard copy with textarea fallback for older browsers / HTTP contexts */
export async function copyTextSafely(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy fallback
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
