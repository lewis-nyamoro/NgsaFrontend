/**
 * @fileoverview Core Hooks Module Exports
 */

// API hooks
export {
  useApiQuery,
  usePaginatedQuery,
  useApiPost,
  useApiPut,
  useApiPatch,
  useApiDelete,
  useCrud,
} from './useApi';
export type { UseApiQueryOptions, UseApiMutationOptions, UseCrudOptions } from './useApi';

// Storage hooks
export { useLocalStorage, useSessionStorage } from './useLocalStorage';

// Debounce hooks
export { useDebounce, useDebouncedCallback, useThrottledCallback, useDebouncedSearch } from './useDebounce';

// Disclosure hooks
export { useDisclosure, useDisclosures, useModalWithData, useConfirmDialog } from './useDisclosure';
export type { UseDisclosureReturn } from './useDisclosure';

// Table hooks
export { useTable } from './useTable';
export type { TableState, UseTableOptions, UseTableReturn } from './useTable';
