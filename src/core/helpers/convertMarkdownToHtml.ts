// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import markdownIt from 'markdown-it'

import { full as emoji } from 'markdown-it-emoji'
import footnote from 'markdown-it-footnote'
import container from 'markdown-it-container'

import sub from 'markdown-it-sub'
import sup from 'markdown-it-sup'
import deflist from 'markdown-it-deflist'
import abbr from 'markdown-it-abbr'
import insert from 'markdown-it-ins'
import mark from 'markdown-it-mark'
import taskLists from 'markdown-it-task-lists'
import miip from 'markdown-it-images-preview'
import html5Embed from 'markdown-it-html5-embed'
import markdownItImSize from 'markdown-it-imsize'
import sanitizeHtml from 'sanitize-html'

const md = markdownIt({
  html: true, // Enable HTML tags in source
  xhtmlOut: true, // Use '/' to close single tags (<br />).
  breaks: true, // Convert '\n' in paragraphs into <br>
  langPrefix: 'lang-', // CSS language prefix for fenced blocks. Can be
  linkify: false,
  typographer: true,
  quotes: '“”‘’',
})

md.use(emoji)
  .use(taskLists)
  .use(sup)
  .use(sub)
  .use(container)
  .use(container, 'hljs-left') /* align left */
  .use(container, 'hljs-center') /* align center */
  .use(container, 'hljs-right') /* align right */
  .use(deflist)
  .use(abbr)
  .use(footnote)
  .use(insert)
  .use(mark)
  .use(container)
  .use(miip)
  .use(html5Embed, {
    html5embed: {
      useImageSyntax: true,
    },
  })
  .use(markdownItImSize)

// CSS values without functions such as url()
const CSS_VALUE = [/^[-\w.%# ,]+$/]

// include what Markdown plugins and report templates emit
const SANITIZE_OPTIONS = {
  allowedTags: [
    ...sanitizeHtml.defaults.allowedTags,
    'audio',
    'del',
    'details',
    'img',
    'input',
    'ins',
    'label',
    'source',
    'summary',
    'video',
  ],
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    '*': ['class', 'data-line', 'id'],
    a: [...sanitizeHtml.defaults.allowedAttributes.a, 'style'],
    abbr: ['title'],
    audio: ['controls', 'preload', 'src'],
    code: ['language'],
    img: [...sanitizeHtml.defaults.allowedAttributes.img, 'style'],
    input: ['checked', 'disabled', 'max', 'min', 'type', 'value'],
    source: ['src', 'type'],
    td: ['style'],
    th: ['style'],
    video: ['controls', 'height', 'poster', 'preload', 'src', 'width'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesByTag: {
    audio: ['data', 'http', 'https'],
    img: ['data', 'http', 'https'],
    source: ['data', 'http', 'https'],
    video: ['data', 'http', 'https'],
  },
  allowedSchemesAppliedToAttributes: ['href', 'poster', 'src'],
  allowedStyles: {
    '*': Object.fromEntries(
      [
        'border',
        'border-radius',
        'color',
        'display',
        'float',
        'font-weight',
        'height',
        'margin',
        'margin-bottom',
        'margin-left',
        'margin-right',
        'margin-top',
        'max-height',
        'max-width',
        'text-align',
        'text-decoration',
        'vertical-align',
        'width',
      ].map((property) => [property, CSS_VALUE]),
    ),
  },
  // Task lists and printed slider items only
  exclusiveFilter: (frame) => frame.tag === 'input' && !['checkbox', 'range'].includes(frame.attribs.type),
}

export const convertMarkdownToHtml = (markdown: string, addPageBreak = false): string => {
  // Render method add \n to end of string
  const html = sanitizeHtml(md.render(markdown), SANITIZE_OPTIONS)

  if (addPageBreak) {
    return `<div style="page-break-before: always">${html}</div>`
  }

  return html
}
