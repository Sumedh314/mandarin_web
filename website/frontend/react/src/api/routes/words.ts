import request from "../client.ts";

/**
 * Add a list of words to the database.
 *
 * @param words List of words to add to database
 * @returns The success or error message
 */
export async function addWords(words: Array<string>): Promise<string> {
  return await request("/words", "POST", words);
}

/**
 * Get the IDs of each word from the database.
 *
 * @param words The list of words to get the IDs of
 * @returns The IDs of each word
 */
export async function getWordIds(
  words: Array<string>,
): Promise<Record<string, number>> {
  return await request(`/words/learning/ids`, "POST", words);
}

/**
 * Get the proficiency levels of each word of the given array.
 *
 * @param wordIds List of word IDs
 * @returns The proficiency levels of the given words
 */
export async function getWordProficiencyLevels(
  wordIds: Array<number>,
): Promise<Record<string, 0 | 1 | 2 | 3>> {
  return await request(`/words/learning/proficiency-levels`, "POST", wordIds);
}

/**
 * Get a list of word IDs that the user has saved from the given list.
 *
 * @param wordIds Word IDs to check
 * @returnsWords that are saved
 */
export async function getSavedWordIds(
  wordIds: Array<number>,
): Promise<Array<number>> {
  return await request("/words/learning/saved", "POST", wordIds);
}

/**
 * Get the HSK levels for the user.
 */
export async function getHskLevels(): Promise<
  Record<string, Record<number, Record<string, number>>>
> {
  return await request("/words/learning/hsk-levels", "GET");
}

/**
 * Segment a piece or multiple pieces of Mandarin text into individual words.
 *
 * @param text The text to segment
 * @returns The segmented text
 */
export async function segmentText(
  text: string | Array<string>,
): Promise<Array<string> | Array<Array<string>>> {
  return await request("/words/segment", "POST", { text: text });
}
