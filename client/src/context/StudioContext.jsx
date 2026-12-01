import { createContext, useContext } from 'react';
// Shared customer, vehicle, booking and session data for every page.
export const Context = createContext(null);
export function useData() {
  return useContext(Context);
}
