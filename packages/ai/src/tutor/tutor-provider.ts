import { mockTutorReply } from "./mock-tutor.js";
import type { TutorRequest, TutorResponse } from "./types.js";

/** Anything that can answer a quick action for a lesson. */
export interface TutorProvider {
  respond(request: TutorRequest): Promise<TutorResponse>;
}

/** The always-available, model-free tutor provider. */
export class MockTutorProvider implements TutorProvider {
  async respond(request: TutorRequest): Promise<TutorResponse> {
    return mockTutorReply(request);
  }
}
