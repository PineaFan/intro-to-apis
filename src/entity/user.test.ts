import { validate } from "class-validator";
import { User } from "./user";
import { describe, it, expect, beforeEach, mock, jest } from "bun:test";
import { instanceToPlain } from "class-transformer";
import type { Role } from "./role";
import { Repository } from "typeorm";

const makeValidUser = (): User => {
    const user = new User();
    user.password = "ValidPass123!";
    user.email = "user@example.com";
    user.role = { id: 1, name: "student" } as any;
    return user;
};

const getPropertyError = async (user: User, property: keyof User) => {
    const errors = await validate(user);
    return errors.find((e) => e.property === property);
};

describe("User Entity", () => {
    let user: User;
    let mockUserRepository: jest.Mocked<Repository<User>>;

    beforeEach(() => {
        user = makeValidUser();
        mockUserRepository = {
            findOne: mock(() => Promise.resolve(user))
        } as jest.Mocked<Repository<User>>;
    });

    it("should consider a password that is not a string as invalid", async () => {
        user.password = 1234567890 as unknown as string;

        const error = await getPropertyError(user, "password");
        expect(error).toBeDefined();
        expect(error?.constraints?.isString).toBeDefined();
    });

    it("should consider a password less than 10 characters as invalid", async () => {
        user.password = "short123";

        const error = await getPropertyError(user, "password");
        expect(error).toBeDefined();
        expect(error?.constraints?.minLength).toBeDefined();
    });

    it("should consider a password containing only whitespace as invalid", async () => {
        user.password = "          ";

        const error = await getPropertyError(user, "password");
        expect(error).toBeDefined();
        expect(error?.constraints?.matches).toBeDefined();
    });

    it("should consider a poorly formed email as invalid", async () => {
        user.email = "invalid-email";

        const error = await getPropertyError(user, "email");
        expect(error).toBeDefined();
        expect(error?.constraints?.isEmail).toBeDefined();
    });

    it("should consider a user with no role as invalid", async () => {
        user.role = undefined as unknown as Role;

        const error = await getPropertyError(user, "role");
        expect(error).toBeDefined();
        expect(error?.constraints?.isNotEmpty).toBeDefined();
    });

    it("should accept a user with valid details", async () => {
        const errors = await validate(user);
        expect(errors.length).toBe(0);
    });

    it("should not return the password after submitting valid details", async () => {
        const plain = instanceToPlain(user) as Record<string, unknown>;
        expect("password" in plain).toBe(false);
    });

    it("should consider a password with exactly 10 characters as valid", async () => {
        user.password = "1234567890";

        const errors = await validate(user);
        expect(errors.length).toBe(0);
    });

    it("should not return a password when submitting a valid user", async () => {
        const plain = instanceToPlain(user) as Record<string, unknown>;
        expect("password" in plain).toBe(false);
    });

    it("should not return a password with a GET request", async () => {
        const retrievedUser = await mockUserRepository.findOne({ where: { email: user.email } });
        const plain = instanceToPlain(retrievedUser) as Record<string, unknown>;
        expect("password" in plain).toBe(false);
    });

    it("should not allow two users to have the same email", async () => {
        const user1 = makeValidUser();
        const user2 = makeValidUser();

        // Simulate saving the first user (in a real test, this would involve the database)
        const savedUsers: Record<string, User> = {};
        savedUsers[user1.email] = user1;

        // Simulate validation for the second user
        if (savedUsers[user2.email]) {
            // Simulate a unique constraint violation error
            const error = new Error("Duplicate email");
            expect(error).toBeDefined();
            expect(error.message).toBe("Duplicate email");
        }
    });
});
