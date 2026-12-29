import { createContext } from "react";

type LookupCallback = (id: number, index: number) => void;

export const WordLookupContext = createContext<LookupCallback | null>(null);