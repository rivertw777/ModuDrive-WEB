import { describe, expect, it } from 'vitest'
import { restoreParentsFirst } from './restore-parents-first'

const entry = (path: string, name: string) => ({ path, name })
const fullPath = (file: { path: string; name: string }) =>
  file.path === '/' ? `/${file.name}` : `${file.path}/${file.name}`

/** Like the API: refuses an item until the folder it was in is back. */
function fakeRestore(existing: string[] = ['/']) {
  const active = new Set(existing)
  return async (file: { path: string; name: string }) => {
    if (!active.has(file.path)) throw new Error(`no folder: ${file.path}`)
    await new Promise((resolve) => setTimeout(resolve, 1))
    active.add(fullPath(file))
  }
}

describe('restoreParentsFirst', () => {
  it('restores a folder before the items trashed out of it, whatever the selection order', async () => {
    const files = [
      entry('/A/B', 'deep.txt'),
      entry('/A', 'f.txt'),
      entry('/A', 'B'),
      entry('/', 'A'),
    ]

    const { failed } = await restoreParentsFirst(files, fakeRestore())

    expect(failed).toEqual([])
  })

  it('reports the folder’s own error first when the folder cannot be restored', async () => {
    const folder = entry('/gone', 'A')
    const child = entry('/gone/A', 'f.txt')
    const other = entry('/', 'ok.txt')

    const { failed, error } = await restoreParentsFirst([child, folder, other], fakeRestore())

    expect(failed).toEqual([folder, child])
    expect(error).toEqual(new Error('no folder: /gone'))
  })
})
