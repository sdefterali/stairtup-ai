/**
 * Stairtup V2.0 - Cloud Functions
 *
 * AI processing, auth triggers, and admin operations.
 * All callable functions require Firebase Authentication.
 */

import * as admin from 'firebase-admin'

admin.initializeApp()

// AI Functions
export { aiChat, aiAnalyze, aiGenerate, aiSuggest } from './ai/chat'

// Auth Triggers (will be implemented in TASK-004+)
// export { onUserCreated } from './auth/onCreate'
// export { onUserDeleted } from './auth/onDelete'

// Module Functions (will be implemented in TASK-010+)
// export { updateProgress } from './modules/progress/updateProgress'

// Admin Functions (will be implemented in TASK-016/017)
// export { setUserRole } from './admin/users'
// export { updateAIConfig } from './admin/ai-config'
