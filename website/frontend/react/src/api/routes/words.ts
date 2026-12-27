import request from "../client.ts";

/**
 * Get the HSK levels for the user.
 */
export async function getHskLevels():
  Promise<Record<string, Record<number, Record<string, number>>>>
{
  return await request('/words/learning/hsk-levels', 'GET');
}