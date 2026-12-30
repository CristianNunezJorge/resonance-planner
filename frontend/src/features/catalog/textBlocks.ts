// The texts of the game are plain text: here they become titles, paragraphs and lists, and their numbers stand out (D154)

export interface TextBlock {
  // An item belongs to the same list as the items next to it
  kind: 'title' | 'paragraph' | 'item'
  text: string
}

const BULLET = /^\s*[-•]\s*(?=\S)/
const MAX_TITLE_LENGTH = 80
const ENDS_LIKE_A_SENTENCE = /[.:;,!?)]$/
// "25%", "14s", "50 points", "2 stacks", "4 time(s)": what a player looks for
const VALUE = /(\d[\d.,]*(?:%|s\b|\s(?:(?:point|stack|time|second)\(s\)|(?:point|stack|time|second)s?\b)))/

// A short line without a full stop, right above another line, is the name of what follows ("Heavy Attack"); if the
// next line starts with a small letter it is only a sentence that goes on
function isTitle(line: string, next: string | undefined): boolean {
  return (
    line.length <= MAX_TITLE_LENGTH && !ENDS_LIKE_A_SENTENCE.test(line) && next !== undefined && next !== '' && !/^[a-z]/.test(next)
  )
}

export function parseGameText(text: string): TextBlock[] {
  const lines = text.split('\n').map((line) => line.trim())
  return lines.flatMap((line, index): TextBlock[] => {
    if (line === '') {
      return []
    }
    if (BULLET.test(line)) {
      return [{ kind: 'item', text: line.replace(BULLET, '') }]
    }
    return [{ kind: isTitle(line, lines[index + 1]) ? 'title' : 'paragraph', text: line }]
  })
}

/** The blocks to draw together: the items of a list are one group, any other block is alone. */
export function groupItems(blocks: TextBlock[]): TextBlock[][] {
  return blocks.reduce<TextBlock[][]>((groups, block) => {
    const last = groups.at(-1)
    return block.kind === 'item' && last?.[0].kind === 'item'
      ? [...groups.slice(0, -1), [...last, block]]
      : [...groups, [block]]
  }, [])
}

/** "Lasts for 14s" → ["Lasts for ", "14s", ""]: the odd pieces are the values. */
export function splitValues(text: string): string[] {
  return text.split(VALUE)
}

// A cut right after a title or after "While in Incarnation:" would leave them with nothing under
const announcesNext = (block: TextBlock) => block.kind === 'title' || block.text.endsWith(':')

/**
 * A long text in two parts, the second one to open on request. A text a little longer than the limit stays whole:
 * opening it for two more lines is not worth it.
 */
export function splitLongText(blocks: TextBlock[], limit: number): { shown: TextBlock[]; hidden: TextBlock[] } {
  const total = blocks.reduce((sum, block) => sum + block.text.length, 0)
  if (total <= limit * 1.5) {
    return { shown: blocks, hidden: [] }
  }
  let length = 0
  const cut = blocks.findIndex((block, index) => {
    const isFull = index > 0 && length + block.text.length > limit && !announcesNext(blocks[index - 1])
    length += block.text.length
    return isFull
  })
  return cut === -1 ? { shown: blocks, hidden: [] } : { shown: blocks.slice(0, cut), hidden: blocks.slice(cut) }
}
