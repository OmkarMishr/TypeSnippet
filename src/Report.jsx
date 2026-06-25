export default function Report({
  cpm,
  accuracy,
  samples,
  saveState,
  onRetry,
  onNext,
  onClose,
  onSignIn,
  onLeaderboard,
}) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Report</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <div className="stat-grid">
          <div className="stat">
            <div className="stat-label">CPM</div>
            <div className="stat-value">{cpm}</div>
          </div>
          <div className="stat">
            <div className="stat-label">ACC</div>
            <div className="stat-value">{accuracy}%</div>
          </div>
        </div>

        <Chart samples={samples} />

        <SaveStatus state={saveState} onSignIn={onSignIn} onLeaderboard={onLeaderboard} />

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onRetry}>Retry</button>
          <button className="btn btn-primary" onClick={onNext}>Next Example</button>
        </div>
      </div>
    </div>
  )
}

function SaveStatus({ state, onSignIn, onLeaderboard }) {
  if (!state) return null

  if (state === 'guest') {
    return (
      <div className="save-status">
        <button className="link-btn" onClick={onSignIn}>Sign in</button> to save this
        score and join the leaderboard.
      </div>
    )
  }

  let text = ''
  if (state === 'saving') text = 'Saving your score…'
  else if (state === 'best') text = '🎉 New personal best — saved to the leaderboard!'
  else if (state === 'kept') text = 'Saved. Your previous best still stands.'
  else if (state === 'error') text = 'Could not save your score. Check your connection.'

  return (
    <div className="save-status">
      {text}
      {(state === 'best' || state === 'kept') && (
        <>
          {' '}
          <button className="link-btn" onClick={onLeaderboard}>View leaderboard</button>
        </>
      )}
    </div>
  )
}

function Chart({ samples }) {
  const width = 460
  const height = 180
  const pad = 12
  const data = samples.length ? samples : [0]
  const max = Math.max(...data, 1)

  const points = data.map((v, i) => {
    const x = data.length === 1
      ? pad
      : pad + (i / (data.length - 1)) * (width - pad * 2)
    const y = height - pad - (v / max) * (height - pad * 2)
    return { x, y }
  })

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ')

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        {[0.25, 0.5, 0.75].map((g) => (
          <line
            key={g}
            className="grid"
            x1={pad}
            x2={width - pad}
            y1={pad + g * (height - pad * 2)}
            y2={pad + g * (height - pad * 2)}
            strokeDasharray="4 4"
          />
        ))}
        <path className="series" d={line} fill="none" />
        {points.map((p, i) => (
          <circle key={i} className="dot" cx={p.x} cy={p.y} r={3} />
        ))}
      </svg>
    </div>
  )
}
