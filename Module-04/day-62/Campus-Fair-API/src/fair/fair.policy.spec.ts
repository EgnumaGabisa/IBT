import { FairEvent, FairEventPolicy, FairUser } from "./fair.policy";
describe("FairEventPolicy", () => {
  const policy = new FairEventPolicy();
  const admin: FairUser = { id: "adm-1", email: "admin@campus.edu", roles: ["admin"] };
  const org1: FairUser = { id: "org-1", email: "org1@campus.edu", roles: ["organizer"] };
  const org2: FairUser = { id: "org-2", email: "org2@campus.edu", roles: ["organizer"] };
  const student: FairUser = { id: "stu-1", email: "stu1@campus.edu", roles: ["student"] };
  const draftEvent: FairEvent = { id: "evt-2", title: "Draft Showcase", organizerId: "org-1", status: "DRAFT" };
  const publishedEvent: FairEvent = { id: "evt-1", title: "Campus Fair", organizerId: "org-1", status: "PUBLISHED" };
  it("allows owner organizer to update their DRAFT event", () => { expect(policy.can(org1, "update", draftEvent)).toBe(true); });
  it("refuses student from creating an event", () => { expect(policy.can(student, "create")).toBe(false); });
  it("refuses student from reading an unpublished DRAFT event", () => { expect(policy.can(student, "read", draftEvent)).toBe(false); });
  it("refuses non-owner organizer from updating another organizer event", () => { expect(policy.can(org2, "update", publishedEvent)).toBe(false); });
  it("refuses deleting a PUBLISHED event even for the owner organizer", () => { expect(policy.can(org1, "delete", publishedEvent)).toBe(false); });
  it("allows admin to delete a PUBLISHED event", () => { expect(policy.can(admin, "delete", publishedEvent)).toBe(true); });
});
