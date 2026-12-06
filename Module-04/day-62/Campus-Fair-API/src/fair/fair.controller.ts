import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseInterceptors
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { extname } from "path";
import { diskStorage } from "multer";
import * as fs from "fs";
import { randomUUID } from "crypto";
import { CheckFairPolicy, CurrentEvent, FairEvent, FairUser, Roles } from "./fair.policy";
import { FairService } from "./fair.service";

const allowedMimeTypes = ["image/jpeg", "image/png"];

@Controller("events")
export class FairController {
  constructor(private readonly fairService: FairService) {}

  @Get()
  findAll(@Req() req: { user: FairUser }) {
    return this.fairService.findVisibleEvents(req.user);
  }

  @Get(":id")
  @CheckFairPolicy("read")
  findOne(@CurrentEvent() event: FairEvent) {
    return event;
  }

  @Post()
  @Roles("admin", "organizer")
  @CheckFairPolicy("create")
  create(
    @Req() req: { user: FairUser },
    @Body() body: { title: string; status?: "DRAFT" | "PUBLISHED" }
  ) {
    return this.fairService.createEvent(req.user, body);
  }

  @Patch(":id")
  @Roles("admin", "organizer")
  @CheckFairPolicy("update")
  update(
    @Req() req: { user: FairUser },
    @CurrentEvent() event: FairEvent,
    @Body() body: Partial<{ title: string; status: FairEvent["status"] }>
  ) {
    return this.fairService.updateEvent(req.user, event.id, body);
  }

  @Post(":id/poster")
  @Roles("admin", "organizer")
  @CheckFairPolicy("update")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          fs.mkdirSync("./uploads", { recursive: true });
          cb(null, "./uploads");
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          cb(null, `poster-${Date.now()}-${randomUUID().slice(0, 8)}${ext}`);
        }
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!allowedMimeTypes.includes(file.mimetype)) {
          return cb(new BadRequestException("Only JPEG and PNG images are allowed"), false);
        }
        cb(null, true);
      }
    })
  )
  uploadPoster(
    @Req() req: { user: FairUser },
    @Param("id") id: string,
    @UploadedFile() file?: { filename: string; path: string }
  ) {
    return this.fairService.uploadPoster(req.user, id, file);
  }

  @Delete(":id")
  @Roles("admin", "organizer")
  @CheckFairPolicy("delete")
  remove(@CurrentEvent() event: FairEvent) {
    return this.fairService.deleteEvent(event.id);
  }
}