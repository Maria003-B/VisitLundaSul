export type SubmissionResponse = {
  ok: boolean;
  code?: string;
  reference?: string;
  alreadySubscribed?: boolean;
};

export function isSubmissionResponse(value: unknown): value is SubmissionResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "ok" in value &&
    typeof value.ok === "boolean" &&
    (!("code" in value) || typeof value.code === "string") &&
    (!("reference" in value) || typeof value.reference === "string") &&
    (!("alreadySubscribed" in value) || typeof value.alreadySubscribed === "boolean")
  );
}
