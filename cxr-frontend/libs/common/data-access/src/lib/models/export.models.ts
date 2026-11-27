import { Classification, Detection, Patient } from './report.models';

export interface Export {
  id: number;
  token: string;
  patientFirstName: string;
  patientLastName: string;
  reportId: string;
  createdAt: Date;
  availableUntil: Date;
}

export interface NewExport {
  reportId: string;
  availableUntil: Date;
}

export interface Preview {
   reportId: string;
   patient: Patient;
   classifications: Classification[];
   detections: Detection[];
   imageUrl: string;
   diagnostic: string;
   createdAt: Date;
   medicFirstName: string;
   medicLastName: string;
   medicEmail: string;
   modelName: string;
}

export interface Email {
  email: string;
}
