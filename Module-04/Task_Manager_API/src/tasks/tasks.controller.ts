import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { AppRequest } from "../common/request-id.middleware";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { TasksService } from "./tasks.service";

@Controller("tasks")
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}
  @Post() create(@Req() req: AppRequest, @Body() dto: CreateTaskDto) { return this.tasksService.createForUser(req.user!.userId, dto); }
  @Get("mine") findMine(@Req() req: AppRequest) { return this.tasksService.findMine(req.user!.userId); }
  @Get("all") @Roles("staff") findAll() { return this.tasksService.findAll(); }
  @Get(":id") findOne(@Req() req: AppRequest, @Param("id") id: string) { return this.tasksService.findOneForOwner(id, req.user!.userId); }
  @Patch(":id") update(@Req() req: AppRequest, @Param("id") id: string, @Body() dto: UpdateTaskDto) { return this.tasksService.updateForOwner(id, req.user!.userId, dto); }
  @Delete(":id") remove(@Req() req: AppRequest, @Param("id") id: string) { return this.tasksService.removeForOwner(id, req.user!.userId); }
}
