import request from "../client.ts";

interface WordData {
  forms: [
    {
      bopomofo: string;
      classifiers: string;
      pinyin: string;
      traditional: string;
      translations: string;
    },
  ];
  frequency: number;
  hsk_new_level: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
  hsk_old_level: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  id: number;
  parts_of_speech: string;
  proficiency: 0 | 1 | 2 | 3;
  radical: string;
  saved: boolean;
  text: string;
  times_clicked: number;
}

/**
 * Add a list of words to the database.
 *
 * @param words List of words to add to database
 * @returns The success or error message
 */
export async function addWords(words: Array<string>): Promise<string> {
  return await request(`/words`, "POST", words);
}

/**
 * Get all the data of a word.
 *
 * @param wordId The ID of the word
 * @returns The word's data
 */
export async function getWordData(wordId: number): Promise<WordData> {
  return await request(`/words/learning/${wordId}`, "GET");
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
 * Update proficiency levels for words before and at the selected word.
 *
 * @param previousWordIds IDs of words before the selected word
 * @param currentWordId ID of the selected word
 * @returns The updated proficiency levels
 */
export async function updateWordProficiencyLevels(
  previousWordIds: number[],
  currentWordId: number,
): Promise<Record<number, 0 | 1 | 2 | 3>> {
  return await request(`/words/learning/proficiency-levels`, "PATCH", {
    previousWordIds,
    currentWordId,
  });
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
  return await request(`/words/learning/saved`, "POST", wordIds);
}

/**
 * Get the HSK levels for the user.
 */
export async function getHskLevels(): Promise<
  Record<string, Record<number, Record<string, number>>>
> {
  return await request(`/words/learning/hsk-levels`, "GET");
}

/**
 * Segment a piece or multiple pieces of Mandarin text into individual words.
 *
 * @param text The text to segment
 * @returns The segmented text
 */
export async function segmentText(
  text: string | string[],
): Promise<string[] | string[][]> {
  return await request(`/words/segment`, "POST", { text: text });
}

/**
 * Gets the pinyin representation of a piece of Mandarin text
 *
 * @param text The text to convert to pinyin
 * @param context Optional text surrounding target text
 * @returns The pinyin representation of the text
 */
export async function getTextPinyin(
  text: string,
  context?: string,
): Promise<string> {
  return await request(`/words/pinyin`, "POST", {
    text: text,
    context: context,
  });
}

/**
 * Gets the translation of a piece of text
 *
 * @param text The text to translate
 * @returns The translation of the text
 */
export async function getTranslation(text: string): Promise<string> {
  return await request(`/words/translate`, "POST", { text: text });
}
