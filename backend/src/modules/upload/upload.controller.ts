import { Controller, Post, UseInterceptors, UploadedFiles, BadRequestException, UseGuards } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  @Post('phase-images')
  @UseInterceptors(
    FileFieldsInterceptor(
      [{ name: 'images', maxCount: 10 }],
      {
        storage: diskStorage({
          destination: (req, file, cb) => {
            const dest = join(process.cwd(), 'backend/uploads/phases');
            if (!existsSync(dest)) {
              mkdirSync(dest, { recursive: true });
            }
            cb(null, dest);
          },
          filename: (req, file, cb) => {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
            const ext = extname(file.originalname);
            const filename = `phase-${uniqueSuffix}${ext}`;
            cb(null, filename);
          },
        }),
        fileFilter: (req, file, cb) => {
          const allowedTypes = /jpeg|jpg|png|gif|webp/;
          const ext = allowedTypes.test(extname(file.originalname).toLowerCase());
          if (ext) {
            cb(null, true);
          } else {
            cb(new BadRequestException('Only image files are allowed'), false);
          }
        },
      },
    ),
  )
  async uploadPhaseImages(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files || !files['images'] || files['images'].length === 0) {
      throw new BadRequestException('No images uploaded');
    }
    const urls = files['images'].map(f => `/uploads/phases/${f.filename}`);
    return { urls };
  }
}
