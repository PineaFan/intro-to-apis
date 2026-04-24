import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { IsEmail, IsNotEmpty, IsString, Matches, MinLength } from "class-validator";
import { Exclude } from "class-transformer";
import { Role } from "@/entity/role";

@Entity({ name: "user" })
export class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ select: false })
    @Exclude()
    @IsString()
    @Matches(/\S/, { message: "Password cannot be empty or whitespace" })
    @MinLength(10, { message: "Password must be at least 10 characters long" })
    password!: string;

    @Column({ unique: true })
    @IsEmail({}, { message: "Must be a valid email address" })
    email!: string;

    @ManyToOne(() => Role, { nullable: false, eager: true })
    @IsNotEmpty({ message: "Role is required" })
    role!: Role;
}
