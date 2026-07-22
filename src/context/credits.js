import { createContext } from "react";

export const DAILY_CREDIT_LIMIT = 10;
export const CREDIT_COSTS = Object.freeze({
  ai: 3,
  standard: 1,
});

export const CreditsContext = createContext(null);
