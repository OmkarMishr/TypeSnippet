import { useEffect, useMemo, useRef, useState } from 'react'
import { snippets } from './snippets'
import { highlight } from './highlight'
import Report from './Report.jsx'
import AuthModal from './AuthModal.jsx'
import Leaderboard from './Leaderboard.jsx'
import { useAuth } from './auth'
import { saveScore } from './scores'

// Selectable test durations, in seconds.
const DURATIONS = [
  { label: '30 sec', value: 30 },
  { label: '1 min', value: 60 },
  { label: '2 min', value: 120 },
  { label: '5 min', value: 300 },
]

export default function App() {
  const { user, enabled: authEnabled, signOut } = useAuth()
  const [theme, setTheme] = useState(
    () => localStorage.getItem('ts-theme') || 'dark',
  )
  const [showAuth, setShowAuth] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [saveState, setSaveState] = useState(null) // null | 'saving' | 'best' | 'kept' | 'guest'
  const [index, setIndex] = useState(0)
  const [durationSec, setDurationSec] = useState(60)
  const [typed, setTyped] = useState('')
  const [startedAt, setStartedAt] = useState(null)
  const [elapsed, setElapsed] = useState(0)
  const [finished, setFinished] = useState(false)
  const [samples, setSamples] = useState([]) // CPM samples over time, for the chart
  // Stats accumulated from snippets already completed within this test run,
  // so the clock keeps running across multiple short snippets.
  const [accCorrect, setAccCorrect] = useState(0)
  const [accTyped, setAccTyped] = useState(0)
  const hiddenRef = useRef(null)

  const snippet = snippets[index]
  const target = snippet.code
  const tokens = useMemo(() => highlight(target), [target])

  // Start a brand-new test run (clears the clock and accumulated stats).
  function reset() {
    setTyped('')
    setStartedAt(null)
    setElapsed(0)
    setFinished(false)
    setSamples([])
    setAccCorrect(0)
    setAccTyped(0)
    focusInput()
  }

  function focusInput() {
    // Defer so the element exists / is enabled before focusing.
    requestAnimationFrame(() => hiddenRef.current?.focus())
  }

  // Apply the theme to the document root and remember the choice.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('ts-theme', theme)
  }, [theme])

  // When a run finishes, record the result to the leaderboard (if signed in).
  useEffect(() => {
    if (!finished) {
      setSaveState(null)
      return
    }
    if (!authEnabled) return
    if (!user) {
      setSaveState('guest')
      return
    }
    setSaveState('saving')
    saveScore(user, { cpm: liveCpm, accuracy, durationSec })
      .then((r) => setSaveState(r.isBest ? 'best' : 'kept'))
      .catch(() => setSaveState('error'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

  // Move to the next snippet mid-test without stopping the clock, banking the
  // stats from the snippet that was just completed.
  function advanceSnippet() {
    setAccCorrect((c) => c + countCorrect(typed, target))
    setAccTyped((t) => t + typed.length)
    setTyped('')
    setIndex((i) => (i + 1) % snippets.length)
    focusInput()
  }

  // Stopwatch + periodic CPM sampling while typing is in progress. The test
  // ends automatically once the selected duration has elapsed.
  useEffect(() => {
    if (startedAt == null || finished) return
    const id = setInterval(() => {
      const seconds = (Date.now() - startedAt) / 1000
      if (seconds >= durationSec) {
        finish(durationSec)
        return
      }
      setElapsed(seconds)
      setSamples((prev) => {
        const correct = accCorrect + countCorrect(typed, target)
        const cpm = seconds > 0 ? Math.round((correct / seconds) * 60) : 0
        return [...prev, cpm]
      })
    }, 1000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt, finished, typed, target, durationSec, accCorrect])

  function handleChange(e) {
    if (finished) return
    const value = e.target.value
    // Don't allow typing past the end of the snippet.
    const next = value.slice(0, target.length)
    if (startedAt == null && next.length > 0) {
      setStartedAt(Date.now())
    }
    setTyped(next)
    // Snippet completed: keep going with the next one until time runs out.
    if (next.length === target.length) {
      const seconds = startedAt ? (Date.now() - startedAt) / 1000 : 0
      if (seconds >= durationSec) {
        // Time's up. Leave `next` as the in-progress snippet so the final
        // tally counts it once (accCorrect + the current snippet).
        finish(durationSec, next)
      } else {
        // Bank this snippet and load the next one; the clock keeps running.
        setAccCorrect((c) => c + countCorrect(next, target))
        setAccTyped((t) => t + next.length)
        setTyped('')
        setIndex((i) => (i + 1) % snippets.length)
        focusInput()
      }
    }
  }

  function finish(forcedSeconds, finalTyped = typed) {
    const seconds = forcedSeconds != null
      ? forcedSeconds
      : startedAt ? (Date.now() - startedAt) / 1000 : 0
    setElapsed(seconds)
    setFinished(true)
    const correct = accCorrect + countCorrect(finalTyped, target)
    const cpm = seconds > 0 ? Math.round((correct / seconds) * 60) : 0
    setSamples((prev) => [...prev, cpm])
  }

  function changeSnippet(i) {
    setIndex(i)
    reset()
  }

  function changeDuration(value) {
    setDurationSec(value)
    reset()
  }

  // Live figures combine banked stats with the snippet in progress.
  const currentCorrect = countCorrect(typed, target)
  const totalCorrect = accCorrect + currentCorrect
  const totalTyped = accTyped + typed.length
  const accuracy = totalTyped > 0
    ? Math.round((totalCorrect / totalTyped) * 100)
    : 100
  const liveCpm = elapsed > 0 ? Math.round((totalCorrect / elapsed) * 60) : 0
  const remaining = Math.max(0, Math.ceil(durationSec - elapsed))

  function nextExample() {
    reset()
    setIndex((i) => (i + 1) % snippets.length)
  }

  return (
    <div className="page" onClick={focusInput}>
      <header className="masthead">
        <div>
          <h1>TypeSnippet</h1>
          <p className="tagline">
            Talk is cheap. Show me the code! <em>- Linus Torvalds</em>
          </p>
        </div>
        <div className="topbar" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setShowLeaderboard(true)}
          >
             Leaderboard
          </button>
          {user ? (
            <>
              <span className="user-chip" title={user.email || ''}>
                {user.displayName || user.email}
              </span>
              <button type="button" className="theme-toggle" onClick={() => signOut()}>
                Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setShowAuth(true)}
            >
              Sign in
            </button>
          )}
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          >
            {theme === 'dark' ? ' Light' : ' Dark'}
          </button>
        </div>
      </header>

      <main className="card">
        <div className="meta">
          <div className="meta-row">
            <span className="meta-label">Snippet</span>
            <div className="select-wrap">
              <select
                value={index}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => changeSnippet(Number(e.target.value))}
              >
                {snippets.map((s, i) => (
                  <option key={s.id} value={i}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="meta-row">
            <span className="meta-label">Duration</span>
            <div className="duration-group" onClick={(e) => e.stopPropagation()}>
              {DURATIONS.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  className={`duration-btn${durationSec === d.value ? ' active' : ''}`}
                  onClick={() => changeDuration(d.value)}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
          <div className="meta-row">
            <span className="meta-label">URL</span>
            <a
              className="meta-url"
              href={snippet.url}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              {snippet.url}
            </a>
          </div>
        </div>

        <div className="code-area">
          <pre className="code">
            <CodeView tokens={tokens} typed={typed} />
          </pre>
          <textarea
            ref={hiddenRef}
            className="hidden-input"
            value={typed}
            onChange={handleChange}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label="Typing input"
          />
        </div>

        <div className="status-bar">
          {typed.length === 0 && startedAt == null
            ? `Start typing...   ·   ${formatTime(durationSec)} on the clock`
            : `Time left: ${formatTime(remaining)}   ·   CPM: ${liveCpm}   ·   ACC: ${accuracy}%`}
        </div>
      </main>

      <footer className="legal">
        Legal notice: the above code snippets are taken for educational purposes
        from their respective repositories. Please follow the provided links to
        get information about the license of each snippet.
      </footer>

      {finished && (
        <Report
          cpm={liveCpm}
          accuracy={accuracy}
          samples={samples}
          saveState={saveState}
          onRetry={reset}
          onNext={nextExample}
          onClose={() => setFinished(false)}
          onSignIn={() => setShowAuth(true)}
          onLeaderboard={() => setShowLeaderboard(true)}
        />
      )}

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}

      {showLeaderboard && (
        <Leaderboard
          currentUid={user?.uid}
          onClose={() => setShowLeaderboard(false)}
        />
      )}
    </div>
  )
}

function CodeView({ tokens, typed }) {
  let charIndex = 0
  return (
    <code>
      {tokens.map((t, k) => {
        const i = charIndex++
        let state = 'pending'
        if (i < typed.length) {
          state = typed[i] === t.char ? 'correct' : 'incorrect'
        } else if (i === typed.length) {
          state = 'cursor'
        }
        const cls = `tok tok-${t.type} st-${state}`
        // Render newlines as actual line breaks within <pre>.
        if (t.char === '\n') {
          return <span key={k} className={cls}>{'\n'}</span>
        }
        return (
          <span key={k} className={cls}>
            {t.char}
          </span>
        )
      })}
    </code>
  )
}

function countCorrect(typed, target) {
  let correct = 0
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === target[i]) correct++
  }
  return correct
}

function formatTime(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds))
  const m = Math.floor(s / 60)
  const rem = s % 60
  return `${m}:${String(rem).padStart(2, '0')}`
}
