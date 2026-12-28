import request from "../client";

/**
 * Get the transcript of a video.
 *
 * @param videoId The ID of the video
 * @returns The transcript of the video
 */
export async function getTranscript(
  videoId: string,
): Promise<Array<{start: number, text: string, duration: number}>> {
  return await request(`/videos/transcripts/${videoId}`, "GET");
}
