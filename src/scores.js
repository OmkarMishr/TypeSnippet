// Leaderboard persistence. Each user has a single document in the
// `leaderboard` collection keyed by their uid that holds their personal best
// run. We only overwrite it when a new run beats the stored CPM.
import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore'
import { db, firebaseEnabled } from './firebase'

// Persist a finished run as the user's best, if it beats their previous best.
// Returns { saved, isBest } so the UI can give feedback.
export async function saveScore(user, { cpm, accuracy, durationSec }) {
  if (!firebaseEnabled || !user) return { saved: false, isBest: false }

  const ref = doc(db, 'leaderboard', user.uid)
  const existing = await getDoc(ref)
  const prevBest = existing.exists() ? existing.data().cpm ?? 0 : 0

  if (cpm <= prevBest) {
    return { saved: true, isBest: false }
  }

  await setDoc(ref, {
    uid: user.uid,
    name: user.displayName || user.email || 'Anonymous',
    cpm,
    accuracy,
    durationSec,
    updatedAt: serverTimestamp(),
  })
  return { saved: true, isBest: true }
}

// Top N players ordered by best CPM.
export async function fetchLeaderboard(max = 20) {
  if (!firebaseEnabled) return []
  const q = query(
    collection(db, 'leaderboard'),
    orderBy('cpm', 'desc'),
    limit(max),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data())
}
