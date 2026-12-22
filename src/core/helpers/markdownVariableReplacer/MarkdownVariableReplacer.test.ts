import { convertMarkdownToHtml } from '../convertMarkdownToHtml'
import { escapeVariableValue, MarkdownVariableReplacer } from './MarkdownVariableReplacer'

const process = (markdown: string, answers: Record<string, string>, nickname = '') =>
  new MarkdownVariableReplacer([], answers, null, nickname).process(markdown)

describe('escapeVariableValue', () => {
  it('escapes HTML and Markdown punctuation', () => {
    expect(escapeVariableValue('<b>*x*</b>')).toBe('&#60;b&#62;&#42;x&#42;&#60;&#47;b&#62;')
  })

  it('keeps nested variables', () => {
    expect(escapeVariableValue('a [[b]] c!')).toBe('a [[b]] c&#33;')
  })
})

describe('MarkdownVariableReplacer', () => {
  it('renders answers as plain text', () => {
    const markdown = process('Answer: [[text]]', {
      text: '<img src=x onerror=alert(1)> [link](https://example.com) **bold**',
    })

    expect(convertMarkdownToHtml(markdown)).toBe(
      '<p>Answer: &lt;img src=x onerror=alert(1)&gt; [link](https://example.com) **bold**</p>\n',
    )
  })

  it('renders answers as plain text in HTML', () => {
    const html = process('<div class="question">[[text]]</div>', { text: '<b>bold</b>' })

    expect(convertMarkdownToHtml(html)).toBe('<div class="question">&lt;b&gt;bold&lt;/b&gt;</div>')
  })

  it('does not treat $ in answers as a replacement pattern', () => {
    expect(convertMarkdownToHtml(process('[[text]]', { text: "$& $` $'" }))).toBe("<p>$&amp; $` $'</p>\n")
  })

  it('escapes the nickname', () => {
    expect(convertMarkdownToHtml(process('Hi [Nickname]', {}, '<i>Sam</i> $&'))).toBe(
      '<p>Hi &lt;i&gt;Sam&lt;/i&gt; $&amp;</p>\n',
    )
  })

  it('resolves nested variables', () => {
    expect(process('[[select]]', { select: 'Hi [[text]]!', text: 'Sam' })).toBe('Hi Sam&#33;')
  })

  it('stops resolving variables that refer to themselves', () => {
    expect(process('[[text]]', { text: '[[text]]' })).toBe('[[text]]')
  })

  it('resolves variable names containing RegExp characters', () => {
    expect(process('[[Activity (1)/item.1]]', { 'Activity (1)/item.1': 'yes' })).toBe('yes')
  })
})
