export function formatDate(date: string, options?: Intl.DateTimeFormatOptions): string {
  const parsed = new Date(date.length === 10 ? `${date}T12:00:00+07:00` : date);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit', month: 'long', year: 'numeric', ...options,
  }).format(parsed);
}

export function getCountdown(target: string) {
  const diff = Math.max(0, new Date(target).getTime() - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    ended: diff === 0,
  };
}

const icsTime = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsSafe = (value: string) => value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

export function downloadCalendar(name: string, date: string, location: string) {
  const start = new Date(date);
  const end = new Date(start.getTime() + 3 * 3600000);
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Blush Wedding//Wedding Invitation//VI',
    'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    `UID:${start.getTime()}-wedding-invite@blush-wedding.local`,
    `DTSTAMP:${icsTime(new Date())}`,
    `DTSTART:${icsTime(start)}`,
    `DTEND:${icsTime(end)}`,
    `SUMMARY:${icsSafe(`Lễ cưới - ${name}`)}`,
    `DESCRIPTION:${icsSafe('Trân trọng kính mời bạn đến chung vui cùng chúng mình.')}`,
    `LOCATION:${icsSafe(location)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'lich-le-cuoi.ics'; a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2500);
}
