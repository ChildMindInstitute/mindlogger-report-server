import { convertMarkdownToHtml } from './convertMarkdownToHtml'

describe('convertMarkdownToHtml', () => {
  it.each([
    ['script', 'before\n\n<script>alert(1)</script>\n\nafter', '<script'],
    ['event handler', '<img src="https://example.com/a.png" onerror="alert(1)">', 'onerror'],
    ['iframe', '<iframe srcdoc="<p>x</p>"></iframe>', '<iframe'],
    ['form', '<form action="https://example.com"><button>Go</button></form>', '<form'],
    ['javascript link', '<a href="javascript:alert(1)">x</a>', 'javascript:'],
    ['style element', '<style>body { display: none }</style>', '<style'],
    [
      'CSS function',
      '<img src="https://example.com/a.png" style="width: 10px; background: url(https://example.com)">',
      'url(',
    ],
    ['data URL link', '<a href="data:text/html,<script>alert(1)</script>">x</a>', 'data:'],
  ])('removes %s', (_, markdown, unexpected) => {
    expect(convertMarkdownToHtml(markdown)).not.toContain(unexpected)
  })

  it.each([
    ['table alignment', '| a |\n|-:|\n| 1 |', '<td style="text-align:right">1</td>'],
    ['task list', '- [x] done', '<input class="task-list-item-checkbox" checked disabled type="checkbox" />'],
    ['footnote', 'Note[^1]\n\n[^1]: foot', '<a href="#fn1" id="fnref1">[1]</a>'],
    ['abbreviation', '*[HTML]: Hyper Text\nHTML', '<abbr title="Hyper Text">HTML</abbr>'],
    [
      'sized image',
      '![img](https://example.com/i.png =100x50)',
      '<img src="https://example.com/i.png" alt="img" width="100" height="50" />',
    ],
    [
      'video',
      '![video](https://example.com/v.mp4)',
      '<source type="video/mp4" src="https://example.com/v.mp4"></source>',
    ],
    ['alignment', '::: hljs-center\ncentered\n:::', '<div class="hljs-center">'],
    ['details', '<details><summary>More</summary>hidden</details>', '<details><summary>More</summary>hidden</details>'],
    ['image style', '<img src="https://example.com/a.png" style="width: 50%">', 'style="width:50%"'],
    ['escaped text', '1 < 2 & `<b>`', '1 &lt; 2 &amp; <code>&lt;b&gt;</code>'],
    ['HTTP media', '<img src="http://example.com/a.png">', '<img src="http://example.com/a.png" />'],
    ['data URL media', '<img src="data:image/png;base64,AAAA">', '<img src="data:image/png;base64,AAAA" />'],
  ])('keeps %s', (_, markdown, expected) => {
    expect(convertMarkdownToHtml(markdown)).toContain(expected)
  })

  it('keeps printed item HTML', () => {
    const html =
      '<div class="item-print-container"><div class="item-print radio"><div class="item-name">item</div>' +
      '<div class="options"><div class="option"><img class="radio" src="https://example.com/radio.svg" width="15" height="15">' +
      '<label>Yes</label></div><div class="option"><input type="range" min="0" max="10" value="5"></div></div></div></div>'

    const result = convertMarkdownToHtml(html)

    expect(result).toContain('<img class="radio" src="https://example.com/radio.svg" width="15" height="15" />')
    expect(result).toContain('<label>Yes</label>')
    expect(result).toContain('<input type="range" min="0" max="10" value="5" />')
  })

  it('removes inputs other than checkboxes and ranges', () => {
    expect(convertMarkdownToHtml('<input type="password" name="p">')).not.toContain('<input')
  })
})
