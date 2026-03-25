import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiConsumes,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import * as multer from 'multer';
import { UploadsService } from './uploads.service';

const storage = multer.memoryStorage();
const MAX_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024; // 10MB

function imageFileFilter(
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) {
  if (!/^image\/(png|jpeg|jpg|webp|gif|avif)$/.test(file.mimetype)) {
    return cb(new BadRequestException('Only image files are allowed!'));
  }
  cb(null, true);
}

function documentFileFilter(
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) {
  if (
    ![
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
    ].includes(file.mimetype)
  ) {
    return cb(
      new BadRequestException('Only PDF, JPG, PNG, and WebP files are allowed'),
    );
  }
  cb(null, true);
}

@ApiTags('uploads')
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Post('image')
  @ApiOperation({ summary: 'Upload an image file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Image uploaded successfully',
    schema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Storage path of the uploaded file',
        },
        publicUrl: {
          type: 'string',
          description: 'Public URL to access the uploaded file',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid file or missing file',
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage,
      limits: { fileSize: MAX_BYTES },
      fileFilter: imageFileFilter,
    }),
  )
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    console.log('🚀 ~ UploadsController ~ file:', file);
    if (!file) throw new BadRequestException('El archivo es obligatorio');
    const result = await this.uploads.uploadImage({
      buffer: file.buffer,
      mime: file.mimetype,
      filename: file.originalname || 'image',
    });
    return result;
  }

  @Post('document')
  @ApiOperation({ summary: 'Upload a document file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Document uploaded successfully',
    schema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Storage path of the uploaded file',
        },
        publicUrl: {
          type: 'string',
          description: 'Public URL to access the uploaded file',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid file or missing file',
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage,
      limits: { fileSize: MAX_DOCUMENT_BYTES },
      fileFilter: documentFileFilter,
    }),
  )
  async uploadDocument(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('El archivo es obligatorio');
    return this.uploads.uploadPublicDocument({
      buffer: file.buffer,
      mime: file.mimetype,
      filename: file.originalname || 'document',
      pathPrefix: 'medical-certificates',
    });
  }
}
