import { Body, Controller, Delete, Get, Patch, Post, Req } from "@nestjs/common";
import { CheckFairPolicy, CurrentEvent, FairEvent, FairUser, Roles } from "./fair.policy";
import { FairService } from "./fair.service";
@Controller("events")
export class FairController {
  constructor(private readonly fairService: FairService) {}
  @Get()
  findAll(@Req() req: { user: FairUser }) { return this.fairService.findVisibleEvents(req.user); }
  @Get(":id")
  @CheckFairPolicy("read")
  findOne(@CurrentEvent() event: FairEvent) { return event; }
  @Post()
  @Roles("admin", "organizer")
  @CheckFairPolicy("create")
  create(@Req() req: { user: FairUser }, @Body() body: { title: string; status?: "DRAFT" | "PUBLISHED" }) { return this.fairService.createEvent(req.user, body); }
  @Patch(":id")
  @Roles("admin", "organizer")
  @CheckFairPolicy("update")
  update(@CurrentEvent() event: FairEvent, @Body() body: Partial<{ title: string; status: FairEvent["status"] }>) { return this.fairService.updateEvent(event.id, body); }
  @Delete(":id")
  @Roles("admin", "organizer")
  @CheckFairPolicy("delete")
  remove(@CurrentEvent() event: FairEvent) { return this.fairService.deleteEvent(event.id); }
}
