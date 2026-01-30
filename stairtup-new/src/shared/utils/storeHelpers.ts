/**
 * Shared Store Helper Utilities
 *
 * Common CRUD patterns for Zustand stores to eliminate code duplication
 */

/**
 * Creates a generic delete handler for dictionary-based state
 *
 * @param key - The key in the state object (e.g., 'features', 'expenses')
 * @returns Delete handler function
 *
 * @example
 * ```typescript
 * deleteFeature: createDeleteHandler<ProductRoadmapState>('features')
 * ```
 */
export function createDeleteHandler<T extends Record<string, Record<string, unknown>>>(
  key: keyof T
) {
  return (id: string) => (state: T): Partial<T> => {
    const { [id]: _, ...rest } = state[key]
    return { [key]: rest } as Partial<T>
  }
}

/**
 * Creates a generic add handler for dictionary-based state
 *
 * @param key - The key in the state object
 * @returns Add handler function
 */
export function createAddHandler<T extends Record<string, Record<string, unknown>>, TItem extends { id: string }>(
  key: keyof T
) {
  return (item: TItem) => (state: T): Partial<T> => {
    return {
      [key]: { ...state[key], [item.id]: item }
    } as Partial<T>
  }
}

/**
 * Creates a generic update handler for dictionary-based state
 *
 * @param key - The key in the state object
 * @returns Update handler function
 */
export function createUpdateHandler<T extends Record<string, Record<string, unknown>>, TItem extends Record<string, unknown>>(
  key: keyof T
) {
  return (id: string, updates: Partial<TItem>) => (state: T): Partial<T> => {
    const currentItem = state[key][id] as TItem
    return {
      [key]: {
        ...state[key],
        [id]: {
          ...currentItem,
          ...updates,
          updatedAt: new Date().toISOString()
        }
      }
    } as Partial<T>
  }
}
