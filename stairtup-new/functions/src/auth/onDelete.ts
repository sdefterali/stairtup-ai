/**
 * TASK-025: Firebase Auth onDelete Trigger
 *
 * Cleans up all user data when a user account is deleted.
 * This includes user document, projects, conversations, and analytics.
 */

import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'
import { Timestamp, FieldValue } from 'firebase-admin/firestore'

/**
 * onDelete Trigger - Cleanup user data when account is deleted
 *
 * Triggered by: Firebase Authentication user deletion
 * Deletes:
 *   - /users/{userId}
 *   - /projects where userId === {userId}
 *   - /projects/{projectId}/conversations where userId === {userId}
 *   - Logs deletion to analytics
 */
export const onUserDeleted = functions.auth.user().onDelete(async (user) => {
  const { uid, email } = user
  const db = admin.firestore()

  console.log('🗑️  Starting cleanup for deleted user:', uid, email)

  try {
    // Use batch for atomic deletion (up to 500 operations)
    const batch = db.batch()
    let totalDeleted = 0

    // 1. Delete user document
    const userRef = db.collection('users').doc(uid)
    batch.delete(userRef)
    totalDeleted++

    // 2. Delete all user-owned projects
    const projectsQuery = db.collection('projects').where('userId', '==', uid)
    const projectsSnapshot = await projectsQuery.get()

    if (!projectsSnapshot.empty) {
      projectsSnapshot.docs.forEach((doc) => {
        batch.delete(doc.ref)
        totalDeleted++
      })
    }

    // 3. Delete all user conversations
    // Note: Conversations are stored per project, so we need to query across all projects
    const conversationsQuery = db
      .collectionGroup('conversations')
      .where('userId', '==', uid)
    const conversationsSnapshot = await conversationsQuery.get()

    if (!conversationsSnapshot.empty) {
      conversationsSnapshot.docs.forEach((doc) => {
        batch.delete(doc.ref)
        totalDeleted++
      })
    }

    // 4. Log deletion to analytics (for audit trail)
    const analyticsRef = db.collection('analytics').doc('deletions')
    batch.set(
      analyticsRef,
      {
        deletions: FieldValue.arrayUnion({
          userId: uid,
          email,
          deletedAt: Timestamp.now(),
          projectsDeleted: projectsSnapshot.size,
          conversationsDeleted: conversationsSnapshot.size,
        }),
      },
      { merge: true },
    )
    totalDeleted++

    // Commit batch
    await batch.commit()

    console.log(
      `✅ User cleanup complete: ${totalDeleted} documents deleted for user ${uid}`,
    )
  } catch (error) {
    console.error('❌ Failed to cleanup user data:', uid, error)
    throw error // Rethrow to trigger Cloud Functions retry
  }
})
