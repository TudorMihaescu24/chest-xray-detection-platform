export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  gender: string;
}

export interface InferenceDTO {
  patient: Patient;
  image: File;
  model: string;
}

export interface Classification {
  class_id: number;
  confidence: number;
}

export interface Detection {
  id?: number;
  class_id: number;
  confidence: number;
  x_center: number;
  y_center: number;
  width: number;
  height: number;
}

export interface Report {
  reportId: string;
  imageUrl: string;
  patient: Patient;
  classifications: Classification[];
  detections: Detection[];
  diagnostic: string | null;
  status: string;
  modelName: string;
  createdAt: string;
}

export interface ReportResult {
  reportId: string;
}

export interface AllReportsDTO {
  reportId: string;
  patientFirstName: string;
  patientLastName: string;
  statusReport: string;
  modelName: string;
  createdAt: string;
}

export interface UpdateReportDTO {
  reportId: string;
  status: string;
}

export interface UpdatePatientDTO {
  reportID: string;
  patient: Patient;
}

export interface UpdateDetectionsDTO {
  reportID: string;
  detections: Detection[];
}

export interface UpdateDiagnosticDTO {
  reportId: string;
  content: string;
}
