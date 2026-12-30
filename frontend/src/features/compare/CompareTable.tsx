import type { ReactNode } from 'react'

interface CompareTableProps {
  caption: string
  // The heads of the two columns
  heads: [ReactNode, ReactNode]
  children: ReactNode
}

// Two columns side by side, one row for each thing (D154)
function CompareTable({ caption, heads, children }: CompareTableProps) {
  return (
    <table className="table compare-table">
      <caption className="visually-hidden">{caption}</caption>
      <thead>
        <tr>
          <td />
          <th scope="col">{heads[0]}</th>
          <th scope="col">{heads[1]}</th>
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  )
}

export function CompareRow({ label, cells }: { label: ReactNode; cells: [ReactNode, ReactNode] }) {
  return (
    <tr>
      <th scope="row">{label}</th>
      <td>{cells[0]}</td>
      <td>{cells[1]}</td>
    </tr>
  )
}

interface NumberRowProps {
  label: ReactNode
  // Null when it is not known
  values: [number | null, number | null]
  format: (value: number) => string
  // A short text under each number
  notes?: [string | undefined, string | undefined]
  // The numbers are on their way: the row waits for both, so it never says which is higher too early
  isLoading?: boolean
  // False when the two numbers do not count the same thing
  hasHighest?: boolean
}

/** A row of numbers with the highest one in evidence. */
export function CompareNumberRow(props: NumberRowProps) {
  const { label, values, format, notes, isLoading = false, hasHighest = true } = props
  if (isLoading) {
    return <CompareRow label={label} cells={['…', '…']} />
  }
  const cellOf = (value: number | null, other: number | null) => {
    if (value === null) {
      return <NoValue />
    }
    if (!hasHighest || other === null || value <= other) {
      return format(value)
    }
    return <HighestValue>{format(value)}</HighestValue>
  }
  const withNote = (cell: ReactNode, note: string | undefined) => (
    <>
      {cell}
      {note && <span className="compare-side">{note}</span>}
    </>
  )
  return (
    <CompareRow
      label={label}
      cells={[
        withNote(cellOf(values[0], values[1]), notes?.[0]),
        withNote(cellOf(values[1], values[0]), notes?.[1]),
      ]}
    />
  )
}

/** The highest number of a row. */
export function HighestValue({ children }: { children: ReactNode }) {
  return (
    <span className="game-value">
      {children}
      <span aria-hidden="true"> ▲</span>
      <span className="visually-hidden"> (più alto)</span>
    </span>
  )
}

export function NoValue() {
  return (
    <>
      <span aria-hidden="true">—</span>
      <span className="visually-hidden">non previsto</span>
    </>
  )
}

export default CompareTable
