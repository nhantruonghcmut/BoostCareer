import { configureStore, combineReducers, createListenerMiddleware } from '@reduxjs/toolkit';
import storage from 'redux-persist/lib/storage';
import { persistStore,persistReducer,FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';

import authReducer from './AuthSlice.js';
import { categoryApi } from './CategoryApi.js';
import { guestApi } from './guestApi'; 
import {jobseekerApi} from './jobseekerApi.js';
import {employerApi} from './employerApi.js';
import { setupListeners } from '@reduxjs/toolkit/query';

const persistConfig = {
  key: "root",
  storage,
  // Chỉ persist slice auth. RTK Query cache KHÔNG được persist
  // (dữ liệu cũ sẽ hiện lại sau reload và không khớp server).
  whitelist: ["auth"],
};

const rootReducer = combineReducers({
  auth: authReducer,
  [categoryApi.reducerPath]: categoryApi.reducer,
  [guestApi.reducerPath]: guestApi.reducer,
  [jobseekerApi.reducerPath]: jobseekerApi.reducer,
  [employerApi.reducerPath]: employerApi.reducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

const sessionListener = createListenerMiddleware();
sessionListener.startListening({
  predicate: (_action, currentState, previousState) => {
    const current = currentState.auth.user;
    const previous = previousState.auth.user;
    return current?.id !== previous?.id || current?.role !== previous?.role;
  },
  effect: (_action, { dispatch }) => {
    for (const api of [jobseekerApi, employerApi]) {
      for (const request of dispatch(api.util.getRunningQueriesThunk())) request.abort();
      for (const request of dispatch(api.util.getRunningMutationsThunk())) request.abort();
      dispatch(api.util.resetApiState());
    }
  },
});

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    })
      .prepend(sessionListener.middleware)
      .concat(categoryApi.middleware, guestApi.middleware, jobseekerApi.middleware, employerApi.middleware),
});
setupListeners(store.dispatch);
export const persistor = persistStore(store);

export default store;
