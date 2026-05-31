import { useState } from "react";
import { PreferencesSchema, Preferences } from "../lib/schemas.js";

export function useConstraintValidator() {
  const [validationErrors, setValidationErrors] = useState<Record<string, string> | null>(null);

  const validate = (rawPreferences: any): rawPreferences is Preferences => {
    setValidationErrors(null);
    const result = PreferencesSchema.safeParse(rawPreferences);
    
    if (!result.success) {
      const errorsMap: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const activePath = issue.path.join(".");
        errorsMap[activePath] = issue.message;
      });
      setValidationErrors(errorsMap);
      return false;
    }
    
    return true;
  };

  return {
    validate,
    validationErrors,
    setValidationErrors
  };
}
