import type { FileEntry } from '@/types/file'
import { runBatch } from '@/utils/run-batch'

const depth = (path: string) => path.split('/').filter(Boolean).length

/** The API only restores an item once its original folder is back, so each depth waits for the one above. */
export async function restoreParentsFirst<T extends Pick<FileEntry, 'path'>>(
  files: T[],
  restore: (file: T) => Promise<unknown>,
): Promise<{ failed: T[]; error: unknown }> {
  const failed: T[] = []
  let error: unknown
  for (const level of [...new Set(files.map((file) => depth(file.path)))].sort((a, b) => a - b)) {
    const result = await runBatch(
      files.filter((file) => depth(file.path) === level),
      restore,
    )
    if (failed.length === 0) error = result.error
    failed.push(...result.failed)
  }
  return { failed, error }
}
