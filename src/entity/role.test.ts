import { validate } from "class-validator";
import { Role } from "./role";
import { describe, it, expect } from "bun:test";

describe("Role Entity", () => {
    it("should consider a blank name invalid", async () => {
        const invalidRole = new Role();
        invalidRole.name = "";
        const errors = await validate(invalidRole);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors[0]?.constraints).toHaveProperty("isNotEmpty");
    });

    it("should consider a name with only whitespace invalid", async () => {
        const invalidRole = new Role();
        invalidRole.name = "   ";
        const errors = await validate(invalidRole);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors[0]?.constraints).toHaveProperty("matches");
    });

    it("should consider a name longer than 30 characters invalid", async () => {
        const invalidRole = new Role();
        invalidRole.name = "a".repeat(31);
        const errors = await validate(invalidRole);
        expect(errors.length).toBeGreaterThan(0);
        expect(errors[0]?.constraints).toHaveProperty("maxLength");
    });

    it("should consider a valid name as valid", async () => {
        const validRole = new Role();
        validRole.name = "Admin";
        const errors = await validate(validRole);
        expect(errors.length).toBe(0);
    });
});
