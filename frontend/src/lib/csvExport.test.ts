import { describe, it, expect, beforeEach, vi } from 'vitest'
import { downloadCsv } from './csvExport'
import { triggerDownload } from './downloadFile'

vi.mock('./downloadFile', () => ({ triggerDownload: vi.fn() }))

const mockTriggerDownload = vi.mocked(triggerDownload)

beforeEach(() => {
  mockTriggerDownload.mockClear()
})

describe('downloadCsv', () => {
  it('does nothing for an empty row set', () => {
    downloadCsv([], 'foo')
    expect(mockTriggerDownload).not.toHaveBeenCalled()
  })

  it('quotes values containing commas, quotes, or newlines; passes plain values through', async () => {
    downloadCsv([{ Name: 'Sonja, Deng', Note: 'Said "hi"', Multi: 'line1\nline2', Plain: 'ok' }], 'foo')
    expect(mockTriggerDownload).toHaveBeenCalledTimes(1)
    const [blob, filename] = mockTriggerDownload.mock.calls[0]
    expect(filename).toBe('foo.csv')
    const text = await (blob as Blob).text()
    expect(text).toContain('"Sonja, Deng"')
    expect(text).toContain('"Said ""hi"""')
    expect(text).toContain('"line1\nline2"')
    expect(text).toContain(',ok')
  })

  it('starts with a UTF-8 BOM and uses CRLF line endings', async () => {
    downloadCsv([{ A: '1', B: '2' }, { A: '3', B: '4' }], 'foo')
    const [blob] = mockTriggerDownload.mock.calls[0]
    // Blob.text() decodes as UTF-8 and strips the BOM per the TextDecoder spec, so
    // check the raw bytes instead to confirm the BOM is actually in the payload.
    const bytes = new Uint8Array(await (blob as Blob).arrayBuffer())
    expect([bytes[0], bytes[1], bytes[2]]).toEqual([0xef, 0xbb, 0xbf])
    const text = await (blob as Blob).text()
    expect(text).toContain('A,B\r\n1,2\r\n3,4')
  })
})
