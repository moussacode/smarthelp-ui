export interface VisionResult {
  label: string;
  score: number;
}


export interface Diagnostic {

  diagnostic: string;

  policy: string;

  status: string;

}

interface TaskResponse {
  task_id: string;
}


export interface TicketResponse {

  message: string;

  description: string;

  audio: string | null;

  image: string | null;

  transcription: string | null;

  vision_result: VisionResult | null;

  diagnostic: Diagnostic;

}