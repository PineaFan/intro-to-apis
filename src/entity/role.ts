import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { IsNotEmpty, Matches, MaxLength } from "class-validator";

@Entity()
export class Role {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    @IsNotEmpty({ message: "Name is required" })
    @Matches(/\S/, { message: "Name cannot be empty or whitespace" })
    @MaxLength(30, { message: "Name must be at most 30 characters long" })
    name!: string;
}
