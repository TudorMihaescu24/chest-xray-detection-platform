import {
  Component,
  input,
  OnDestroy,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Card } from 'primeng/card';
import { ReactiveFormsModule } from '@angular/forms';
import { FileUpload } from 'primeng/fileupload';
import { LucidePlus, LucideUpload, LucideX } from '@lucide/angular';
import { Button, ButtonLabel } from 'primeng/button';

@Component({
  selector: 'lib-cxr-uploader',
  imports: [
    ReactiveFormsModule,
    FileUpload,
    LucideUpload,
    Card,
    Button,
    ButtonLabel,
    LucideX,
    LucidePlus,
  ],
  templateUrl: './cxr-uploader.html',
  styleUrl: './cxr-uploader.scss',
})
export class CxrUploader implements OnDestroy {
  fileUpload = viewChild.required<FileUpload>('fileUpload');

  readonly loading = input.required();

  formUpload = output<File | null>();

  readonly file = signal<File | null>(null);
  readonly fileURL = signal<string>('');

  selectFile(event: { files: File[] }) {
    const selectedFile = event.files[0] ?? null;
    this.file.set(selectedFile);

    const url = URL.createObjectURL(selectedFile);
    this.fileURL.set(url);

    this.formUpload.emit(selectedFile);
  }

  clearFile() {
    this.file.set(null);
    this.fileURL.set('');
    this.formUpload.emit(null);
    this.fileUpload().clear();
  }

  ngOnDestroy() {
    this.clearFile();
  }
}
