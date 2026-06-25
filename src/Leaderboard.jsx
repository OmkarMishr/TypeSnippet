import { useEffect, useState } from 'react'
import { fetchLeaderboard } from './scores'
import { firebaseEnabled } from './firebase'

export default function Leaderboard({ currentUid, onClose }) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetchLeaderboard(20)
      .then((data) => { if (active) setRows(data) })
      .catch((err) => { if (active) setError(err?.message || 'Failed to load leaderboard.') })
    return () => { active = false }
  }, [])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-leaderboard" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Leaderboard</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        {!firebaseEnabled && (
          <p className="auth-note">
            Configure Firebase to record scores and see a shared leaderboard.
          </p>
        )}

        {error && <div className="auth-error">{error}</div>}

        {firebaseEnabled && !error && rows === null && (
          <p className="lb-empty">Loading…</p>
        )}

        {firebaseEnabled && rows && rows.length === 0 && (
          <p className="lb-empty">No scores yet — be the first to set one!</p>
        )}

        {rows && rows.length > 0 && (
          <table className="lb-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Player</th>
                <th>CPM</th>
                <th>ACC</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.uid} className={r.uid === currentUid ? 'lb-me' : ''}>
                  <td>{i + 1}</td>
                  <td>{r.name}</td>
                  <td>{r.cpm}</td>
                  <td>{r.accuracy}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="modal-actions">
          <button className="btn btn-primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
