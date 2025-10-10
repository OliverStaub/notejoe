/**
 * Formats minutes into a human-readable time string
 * @param minutes - The number of minutes to format
 * @returns Formatted time string (e.g., "30 min", "1 hour", "1h 30m")
 */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  }
  
  return `${hours}h ${remainingMinutes}m`;
}
