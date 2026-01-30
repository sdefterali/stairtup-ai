import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  getDocs,
  onSnapshot,
  serverTimestamp,
  type DocumentData,
  type QueryConstraint,
} from 'firebase/firestore'
import { db } from './config'

// Document operations
export const getDocument = <T = DocumentData>(path: string, id: string) =>
  getDoc(doc(db, path, id)).then((snap) => (snap.exists() ? (snap.data() as T) : null))

export const setDocument = (
  path: string,
  id: string,
  data: DocumentData,
  options?: { merge?: boolean },
) =>
  setDoc(doc(db, path, id), { ...data, updatedAt: serverTimestamp() }, options || {})

export const updateDocument = (path: string, id: string, data: DocumentData) =>
  updateDoc(doc(db, path, id), { ...data, updatedAt: serverTimestamp() })

export const deleteDocument = (path: string, id: string) => deleteDoc(doc(db, path, id))

// Collection operations
export const queryCollection = async <T = DocumentData>(
  path: string,
  ...constraints: QueryConstraint[]
) => {
  console.log('[queryCollection] Path:', path, 'Constraints:', constraints.length)

  const q = query(collection(db, path), ...constraints)
  const snap = await getDocs(q)

  console.log('[queryCollection] Got', snap.size, 'documents')
  console.log('[queryCollection] Docs:', snap.docs.map(d => ({ id: d.id, data: d.data() })))

  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T & { id: string })
}

// Real-time listener
export const subscribeToDocument = <T = DocumentData>(
  path: string,
  id: string,
  callback: (data: T | null) => void,
) =>
  onSnapshot(doc(db, path, id), (snap) => {
    callback(snap.exists() ? (snap.data() as T) : null)
  })

export const subscribeToCollection = <T = DocumentData>(
  path: string,
  constraints: QueryConstraint[],
  callback: (data: (T & { id: string })[]) => void,
) => {
  const q = query(collection(db, path), ...constraints)
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T & { id: string }))
  })
}

// Re-export commonly used Firestore utilities
export { where, orderBy, serverTimestamp, doc, collection } from 'firebase/firestore'
