export interface APIResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errorCode: number;
}

export interface APIChunk<T> {
  type: string;
  statusNo: number;
  statusMessage: string;
  success: boolean;
  message: string;
  data: T;
  errorCode: number;
}

export const classNames: string[] = [
  'Aortic Enlargement',
  'Cardiomegaly',
  'Lung Opacity',
  'Interstitial Disease',
  'Pleural Abnormalities',
  'Focal Lesions',
  'Pneumothorax',
  'Other lesion',
  'No Finding',
];

export const classColors: string[] = [
  'var(--p-orange-500)',
  'var(--p-red-500)',
  'var(--p-blue-500)',
  'var(--p-purple-500)',
  'var(--p-cyan-500)',
  'var(--p-yellow-500)',
  'var(--p-pink-500)',
  'var(--p-slate-500)',
  'var(--p-green-500)',
];
