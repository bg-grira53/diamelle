import { Injectable } from '@nestjs/common';
import { extname } from 'path';
import { existsSync, mkdirSync } from 'fs';

@Injectable()
export class UploadService {
  private readonly uploadPath = 'backend/uploads';

  constructor() {
    const fullPath = `${process.cwd()}/${this.uploadPath}/phases`;
    if (!existsSync(fullPath)) {
      mkdirSync(fullPath, { recursive: true });
    }
  }

  async savePhaseImages(files: Express.Multer.File[]): Promise<string[]> {
    const urls: string[] = [];
    const baseUrl = '/uploads/phases';

    for (const file of files) {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = extname(file.originalname);
      const filename = `phase-${uniqueSuffix}${ext}`;
      
      urls.push(`${baseUrl}/${filename}`);
    }

    return urls;
  }

  getUploadPath(): string | undefined {
    return `${process.cwd()}/${this.uploadPath}`;
  }
}
