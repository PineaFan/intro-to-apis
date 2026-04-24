import { type Request, type Response } from "express";
import { User } from "@/entity/user";
import { Repository } from "typeorm";
import { ResponseHandler } from "@/helpers/response-handler";
import { StatusCodes } from "http-status-codes";
import { validate } from "class-validator";
import { instanceToPlain } from "class-transformer";

export class UserController {
    constructor(private userRepository: Repository<User>) {}

    getAll = async (_req: Request, res: Response): Promise<void> => {
        this.userRepository
            .find()
            .then((users) => {
                if (!users.length) return ResponseHandler.sendErrorResponse(res, StatusCodes.NO_CONTENT);
                ResponseHandler.sendSuccessResponse(res, users);
            })
            .catch((_error) => {
                ResponseHandler.sendErrorResponse(res, StatusCodes.INTERNAL_SERVER_ERROR, "Failed to retrieve users");
            });
    };

    getById = async (req: Request, res: Response): Promise<void> => {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            ResponseHandler.sendErrorResponse(res, StatusCodes.BAD_REQUEST, "Invalid user ID");
            return;
        }

        this.userRepository
            .findOne({ where: { id: id } })
            .then((user) => {
                if (!user)
                    return ResponseHandler.sendErrorResponse(
                        res,
                        StatusCodes.NOT_FOUND,
                        `User not found with ID: ${id}`
                    );
                ResponseHandler.sendSuccessResponse(res, user);
            })
            .catch((_error) => {
                ResponseHandler.sendErrorResponse(res, StatusCodes.INTERNAL_SERVER_ERROR, "Failed to retrieve user");
            });
    };

    getByEmail = async (req: Request, res: Response): Promise<void> => {
        const email = req.query.email as string;
        if (!email) {
            ResponseHandler.sendErrorResponse(res, StatusCodes.BAD_REQUEST, "Email query parameter is required");
            return;
        }

        this.userRepository
            .findOne({ where: { email: email } })
            .then((user) => {
                if (!user)
                    return ResponseHandler.sendErrorResponse(
                        res,
                        StatusCodes.NOT_FOUND,
                        `User not found with email: ${email}`
                    );
                ResponseHandler.sendSuccessResponse(res, user);
            })
            .catch((_error) => {
                ResponseHandler.sendErrorResponse(res, StatusCodes.INTERNAL_SERVER_ERROR, "Failed to retrieve user");
            });
    };

    create = async (req: Request, res: Response): Promise<void> => {
        const { email, password, roleId } = req.body || {};

        const user = new User();
        user.email = email;
        user.password = password;
        user.role = { id: roleId } as any;

        const errors = await validate(user);
        if (errors.length > 0) {
            const errorMessages = errors.map((error) => Object.values(error.constraints || {}).join(", ")).join("; ");
            ResponseHandler.sendErrorResponse(res, StatusCodes.BAD_REQUEST, errorMessages);
            return;
        }

        this.userRepository
            .save(user)
            .then((newUser) => {
                ResponseHandler.sendSuccessResponse(res, instanceToPlain(newUser), StatusCodes.CREATED);
            })
            .catch((_error) => {
                ResponseHandler.sendErrorResponse(res, StatusCodes.INTERNAL_SERVER_ERROR, "Failed to create user");
            });
    };

    delete = async (req: Request, res: Response): Promise<void> => {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            ResponseHandler.sendErrorResponse(res, StatusCodes.BAD_REQUEST, "Invalid user ID");
            return;
        }

        const userToDelete = await this.userRepository.findOne({ where: { id: id } });
        if (!userToDelete) {
            ResponseHandler.sendErrorResponse(res, StatusCodes.NOT_FOUND, `User not found with ID: ${id}`);
            return;
        }

        await this.userRepository
            .remove(userToDelete)
            .then(() => {
                ResponseHandler.sendSuccessResponse(res, null, StatusCodes.NO_CONTENT);
            })
            .catch((_error) => {
                ResponseHandler.sendErrorResponse(res, StatusCodes.INTERNAL_SERVER_ERROR, "Failed to delete user");
            });
    };

    update = async (req: Request, res: Response): Promise<void> => {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            ResponseHandler.sendErrorResponse(res, StatusCodes.BAD_REQUEST, "Invalid user ID");
            return;
        }

        const { email, password, roleId } = req.body || {};

        const userToUpdate = await this.userRepository.findOne({ where: { id: id } });
        if (!userToUpdate) {
            ResponseHandler.sendErrorResponse(res, StatusCodes.NOT_FOUND, `User not found with ID: ${id}`);
            return;
        }

        userToUpdate.email = email ?? userToUpdate.email;
        userToUpdate.password = password ?? userToUpdate.password;
        userToUpdate.role = roleId ? ({ id: roleId } as any) : userToUpdate.role;

        const errors = await validate(userToUpdate);
        if (errors.length > 0) {
            const errorMessages = errors.map((error) => Object.values(error.constraints || {}).join(", ")).join("; ");
            ResponseHandler.sendErrorResponse(res, StatusCodes.BAD_REQUEST, errorMessages);
            return;
        }

        await this.userRepository
            .save(userToUpdate)
            .then((updatedUser) => {
                ResponseHandler.sendSuccessResponse(res, updatedUser);
            })
            .catch((_error) => {
                ResponseHandler.sendErrorResponse(res, StatusCodes.INTERNAL_SERVER_ERROR, "Failed to update user");
            });
    };
}
