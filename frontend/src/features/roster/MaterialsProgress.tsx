interface MaterialsProgressProps {
  // The id of the bar, unique in the page
  id: string
  percent: number
}

// How much of the needed materials the user already has (D112, point 7)
function MaterialsProgress({ id, percent }: MaterialsProgressProps) {
  return (
    <div className="d-flex align-items-center gap-2 mb-2">
      <label htmlFor={id} className="small mb-0">
        Materiali
      </label>
      <progress id={id} className="completion-progress flex-grow-1" value={percent} max={100} />
      <span className="small">{percent}%</span>
    </div>
  )
}

export default MaterialsProgress
