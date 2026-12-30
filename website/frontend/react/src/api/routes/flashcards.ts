import request from "../client";

/**
 * Get all flashcards that are currently due for review.
 * 
 * @returns The flashcards that are due
 */
export async function getDueFlashcards(): Promise<object[]> {
    return await request(`/srs/flashcards/due`, 'GET');
}