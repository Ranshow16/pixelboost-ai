import { useContext } from "react";
import { CreditsContext } from "./credits";

export default function useCredits() {
  const value = useContext(CreditsContext);
  if (!value) throw new Error("useCredits must be used inside CreditsProvider");
  return value;
}
