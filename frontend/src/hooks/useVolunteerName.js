import { useCallback, useState } from "react";
import { VOLUNTEER_NAME_KEY } from "../data/constants";

function read() {
  try {
    return localStorage.getItem(VOLUNTEER_NAME_KEY) ?? "";
  } catch {
    return "";
  }
}

// Remembers the volunteer's name in this browser (there is no login yet).
export function useVolunteerName() {
  const [name, setName] = useState(read);

  const save = useCallback((value) => {
    setName(value);
    try {
      localStorage.setItem(VOLUNTEER_NAME_KEY, value);
    } catch {
      // Storage can be blocked (private mode). The name just won't persist.
    }
  }, []);

  return [name, save];
}
