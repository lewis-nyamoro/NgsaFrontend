import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import tenantReducer from './slices/tenantSlice';
import notificationsReducer from './slices/notificationsSlice';
import uiReducer from './slices/uiSlice';
import uploadBatchesReducer from './slices/uploadBatchesSlice';
import documentsReducer from './slices/documentsSlice';
import foldersReducer from './slices/foldersSlice';
import sharedDocumentsReducer from './slices/sharedDocumentsSlice';
import departmentsReducer from './slices/departmentsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    tenant: tenantReducer,
    notifications: notificationsReducer,
    ui: uiReducer,
    uploadBatches: uploadBatchesReducer,
    documents: documentsReducer,
    folders: foldersReducer,
    sharedDocuments: sharedDocumentsReducer,
    departments: departmentsReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware(),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
