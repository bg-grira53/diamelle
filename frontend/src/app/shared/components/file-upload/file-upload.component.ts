import { Component, Input, Output, EventEmitter, ElementRef, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

export interface UploadedFile {
  id?: string;
  file: File;
  name: string;
  size: number;
  type: string;
  previewUrl?: string;
  optimizedBlob?: Blob;
  optimizedFile?: File;
  error?: string;
}

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.scss']
})
export class FileUploadComponent implements OnDestroy {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  
  @Input() multiple: boolean = false;
  @Input() accept: string = 'image/*';
  @Input() maxSizeMB: number = 5;
  @Input() maxFiles: number = 10;
  @Input() maxWidth: number = 1920;
  @Input() maxHeight: number = 1920;
  @Input() quality: number = 0.7;
  @Input() initialFiles: UploadedFile[] = [];
  
  @Output() filesChange = new EventEmitter<UploadedFile[]>();
  
  files: UploadedFile[] = [];
  isDragOver: boolean = false;
  errorMessage: string = '';
  isProcessing: boolean = false;
  
  constructor() {}
  
  ngOnDestroy(): void {
    this.files.forEach(f => {
      if (f.previewUrl) {
        URL.revokeObjectURL(f.previewUrl);
      }
    });
  }
  
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;
  }
  
  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
  }
  
  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
    
    const droppedFiles = event.dataTransfer?.files;
    if (droppedFiles) {
      this.processFiles(Array.from(droppedFiles));
    }
  }
  
  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.processFiles(Array.from(input.files));
      input.value = '';
    }
  }
  
  openFileBrowser(): void {
    this.fileInput.nativeElement.click();
  }
  
  async processFiles(newFiles: File[]): Promise<void> {
    this.errorMessage = '';
    
    if (!this.multiple) {
      this.files = [];
    }
    
    const maxToAdd = this.maxFiles - this.files.length;
    const filesToProcess = newFiles.slice(0, maxToAdd);
    
    this.isProcessing = true;
    
    for (const file of filesToProcess) {
      const error = this.validateFile(file);
      if (error) {
        this.errorMessage = error;
        continue;
      }
      
      const uploadedFile = await this.createUploadedFile(file);
      this.files.push(uploadedFile);
    }
    
    this.isProcessing = false;
    this.filesChange.emit([...this.files]);
  }
  
  validateFile(file: File): string | null {
    if (this.accept && this.accept !== '*') {
      const acceptTypes = this.accept.split(',').map(t => t.trim());
      const fileType = file.type;
      const fileName = file.name.toLowerCase();
      let isValid = false;
      
      for (const type of acceptTypes) {
        if (type.startsWith('.')) {
          if (fileName.endsWith(type.toLowerCase())) {
            isValid = true;
            break;
          }
        } else if (type.endsWith('/*')) {
          const category = type.split('/')[0];
          if (fileType.startsWith(category + '/')) {
            isValid = true;
            break;
          }
        } else {
          if (fileType === type) {
            isValid = true;
            break;
          }
        }
      }
      
      if (!isValid) {
        return `Type de fichier non autorisé: ${file.type || fileName}`;
      }
    }
    
    const maxSizeBytes = this.maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return `Fichier trop volumineux: ${this.formatSize(file.size)}. Maximum: ${this.maxSizeMB}MB`;
    }
    
    return null;
  }
  
  async createUploadedFile(file: File): Promise<UploadedFile> {
    const uploadedFile: UploadedFile = {
      id: this.generateId(),
      file: file,
      name: file.name,
      size: file.size,
      type: file.type
    };
    
    if (file.type.startsWith('image/')) {
      try {
        const { blob, dataUrl } = await this.optimizeImage(file);
        uploadedFile.optimizedBlob = blob;
        uploadedFile.optimizedFile = new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
          type: 'image/jpeg'
        });
        uploadedFile.previewUrl = dataUrl;
      } catch (err) {
        uploadedFile.previewUrl = URL.createObjectURL(file);
        uploadedFile.optimizedFile = file;
      }
    } else {
      uploadedFile.previewUrl = undefined;
      uploadedFile.optimizedFile = file;
    }
    
    return uploadedFile;
  }
  
  async optimizeImage(file: File): Promise<{ blob: Blob; dataUrl: string }> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const reader = new FileReader();
      
      reader.onload = (e) => {
        img.src = e.target?.result as string;
      };
      
      img.onload = () => {
        let { width, height } = img;
        
        if (width > this.maxWidth || height > this.maxHeight) {
          const ratio = Math.min(this.maxWidth / width, this.maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }
        
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Could not create blob'));
              return;
            }
            
            const dataUrl = canvas.toDataURL('image/jpeg', this.quality);
            resolve({ blob, dataUrl });
          },
          'image/jpeg',
          this.quality
        );
      };
      
      img.onerror = () => {
        reject(new Error('Could not load image'));
      };
      
      reader.onerror = () => {
        reject(new Error('Could not read file'));
      };
      
      reader.readAsDataURL(file);
    });
  }
  
  removeFile(index: number): void {
    const file = this.files[index];
    if (file.previewUrl && !file.type.startsWith('image/')) {
      URL.revokeObjectURL(file.previewUrl);
    }
    this.files.splice(index, 1);
    this.filesChange.emit([...this.files]);
  }
  
  clearFiles(): void {
    this.files.forEach(f => {
      if (f.previewUrl) {
        URL.revokeObjectURL(f.previewUrl);
      }
    });
    this.files = [];
    this.filesChange.emit([]);
  }
  
  formatSize(bytes: number): string {
    if (bytes < 1024) {
      return bytes + ' B';
    } else if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(1) + ' KB';
    } else {
      return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    }
  }
  
  private generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
  
  getFileIcon(type: string): string {
    if (type.startsWith('image/')) return 'pi-image';
    if (type.startsWith('video/')) return 'pi-video';
    if (type.startsWith('audio/')) return 'pi-volume-up';
    if (type.includes('pdf')) return 'pi-file-pdf';
    if (type.includes('word') || type.includes('document')) return 'pi-file-word';
    if (type.includes('sheet') || type.includes('excel')) return 'pi-file-excel';
    return 'pi-file';
  }
  
  isImageType(type: string): boolean {
    return type.startsWith('image/');
  }
}
