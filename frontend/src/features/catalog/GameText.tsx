import { groupItems, parseGameText, splitLongText, splitValues, type TextBlock } from './textBlocks'

interface GameTextProps {
  text: string
  // Over about this many characters the rest opens on request; without it the text is always whole
  limit?: number
}

// A text of the game, in English as in the sources, with its titles, its lists and its numbers in evidence (D154).
// It is always drawn as text, never as HTML.
function GameText({ text, limit = Infinity }: GameTextProps) {
  const { shown, hidden } = splitLongText(parseGameText(text), limit)
  return (
    <div className="game-text">
      <Blocks blocks={shown} />
      {hidden.length > 0 && (
        <details className="game-text-more">
          <summary>Leggi tutto</summary>
          <Blocks blocks={hidden} />
        </details>
      )}
    </div>
  )
}

function Blocks({ blocks }: { blocks: TextBlock[] }) {
  // The blocks never change place: the index is a good key
  return (
    <div lang="en">
      {groupItems(blocks).map((group, index) =>
        group[0].kind === 'item' ? (
          <ul key={index}>
            {group.map((item, itemIndex) => (
              <li key={itemIndex}>
                <Values text={item.text} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={index} className={group[0].kind === 'title' ? 'game-text-title' : undefined}>
            <Values text={group[0].text} />
          </p>
        ),
      )}
    </div>
  )
}

function Values({ text }: { text: string }) {
  return splitValues(text).map((piece, index) =>
    index % 2 === 1 ? (
      <span key={index} className="game-value">
        {piece}
      </span>
    ) : (
      piece
    ),
  )
}

export default GameText
