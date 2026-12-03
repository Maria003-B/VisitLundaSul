import { handleSubmission } from "../../lib/submit-route";

export async function POST(request: Request) {
  return handleSubmission(request, "newsletter");
}
