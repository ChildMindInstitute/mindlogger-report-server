import { escapeHtml } from './escapeHtml'

describe('escapeHtml', () => {
  it('escapes HTML special characters', () => {
    expect(escapeHtml(`<a href="x">Tom & Jerry's</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;',
    )
  })

  it('converts numbers to strings', () => {
    expect(escapeHtml(42)).toBe('42')
  })
})
