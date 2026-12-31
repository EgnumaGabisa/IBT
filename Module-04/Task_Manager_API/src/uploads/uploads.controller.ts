import { BadRequestException, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { existsSync, mkdirSync } from "fs";
import { diskStorage } from "multer";
import { extname, join } from "path";
import { JwtAuthGuard } from "../common/jwt-auth.guard";

const UPLOAD_DIR = join(process.cwd(), "uploads");
const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "application/pdf"]);
if (!existsSync(UPLOAD_DIR)) mkdirSync(UPLOAD_DIR, { recursive: true });

@Controller("uploads")
@UseGuards(JwtAuthGuard)
export class UploadsController {
  @Post()
  @UseInterceptors(FileInterceptor("file", {
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => cb(ALLOWED_MIMES.has(file.mimetype) ? null : new BadRequestException("Invalid file type"), ALLOWED_MIMES.has(file.mimetype)),
    storage: diskStorage({
      destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
      filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.floor(Math.random() * 1e9)}${extname(file.originalname).toLowerCase()}`),
    }),
  }))
  uploadFile(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException("File is required");
    return { filename: file.filename, size: file.size, mimetype: file.mimetype };
  }
}
