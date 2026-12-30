/**
 * Convert a YouTube transcript timestamp from seconds to hh:mm:ss.
 *
 * @param timestamp time of video in seconds
 * @returns timestamp in mm:ss or hh:mm:ss
 */
export function formatTimestamp(timestamp: string | number): string {
  const totalSeconds = Math.floor(Number(timestamp));

  // Get hours, minutes, and seconds from total seconds
  const minutes = Math.floor(totalSeconds / 60);
  const hours = Math.floor(totalSeconds / 3600);
  const seconds = totalSeconds % 60;

  // Array with parts for final timestamp
  const parts = [];

  // Add values to final timestamp
  if (hours > 0) {
    parts.push(String(hours).padStart(2, "0"));
  }
  parts.push(String(minutes).padStart(2, "0"));
  parts.push(String(seconds).padStart(2, "0"));

  return parts.join(":");
}

/**
 * Round a number of seconds to minutes, hours, days, months, or years.
 * 
 * @param seconds Number of seconds
 * @returns A string with seconds rounded
 */
export function formatSeconds(seconds: number): string {
    const timeFrames = ['y', 'mo', 'd', 'h', 'm'];
    const divisionFactors = [31536000, 2592000, 86400, 3600, 60];

    let index = 0;
    for (const factor of divisionFactors) {
        if (seconds / factor >= 1) {
            let time = Math.round(seconds / factor * 10) / 10;
            let timeFrame = timeFrames[index];

            if (time == divisionFactors[index - 1] / factor) {
                time = 1;
                timeFrame = timeFrames[index - 1];
            }
            
            return `${time}${timeFrame}`;
        }
        index++;
    }
    return '<1m';
}

/**
 * Filter out items from the original list that are not entirely made of
 * Mandarin characters.
 *
 * @param segmentedText Text segmented into individual items
 * @returns Items that are only Mandarin
 */
export function filterText(segmentedText: Array<string>): Array<string> {
  const filteredText = [];
  for (const item of segmentedText) {
    if (textIsMandarin(item)) {
      filteredText.push(item);
    }
  }
  return filteredText;
}

/**
 * Get the YouTube video ID from a given link.
 *
 * @param link URL for video that includes video ID
 * @returns Video ID from the given link
 */
export function getVideoIdFromLink(link: string): string | null {
  const url = new URL(link);

  if (url.hostname === "youtu.be" || url.hostname.endsWith(".youtu.be")) {
    return url.pathname.split("/").filter(Boolean)[0] || null;
  }

  return url.searchParams.get("v");
}

/**
 * Check whether the given text is made entirely of Mandarin characters without
 * punctuation.
 *
 * @param text Text to check if is Mandarin
 * @returns Whether or not the text is Mandarin
 */
function textIsMandarin(text: string) {
  for (const character of text) {
    if (
      character.codePointAt(0)! < 0x4e00 ||
      character.codePointAt(0)! > 0x9fff
    ) {
      return false;
    }
  }
  return true;
}
