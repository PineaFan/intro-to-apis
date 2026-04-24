import { type Request, type Response } from "express";
import { Role } from "@/entity/role";
import { Repository } from "typeorm";
import { StatusCodes } from "http-status-codes";
import { ResponseHandler } from "@/helpers/response-handler";
import { validate } from "class-validator";

export class RoleController {
    constructor(private roleRepository: Repository<Role>) {}

    /** Get all Roles */
    getAll = async (_req: Request, res: Response): Promise<void> => {
        this.roleRepository
            .find()
            .then((roles) => {
                if (!roles.length) return ResponseHandler.sendErrorResponse(res, StatusCodes.NO_CONTENT);
                ResponseHandler.sendSuccessResponse(res, roles);
            })
            .catch((_error) => {
                ResponseHandler.sendErrorResponse(res, StatusCodes.INTERNAL_SERVER_ERROR, "Failed to retrieve roles");
            });
    };

    /** Get Role by ID */
    getById = async (req: Request, res: Response): Promise<void> => {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            ResponseHandler.sendErrorResponse(res, StatusCodes.BAD_REQUEST, "Invalid role ID");
            return;
        }

        this.roleRepository
            .findOne({ where: { id: id } })
            .then((role) => {
                if (!role)
                    return ResponseHandler.sendErrorResponse(
                        res,
                        StatusCodes.NOT_FOUND,
                        `Role not found with ID: ${id}`
                    );
                ResponseHandler.sendSuccessResponse(res, role);
            })
            .catch((_error) => {
                ResponseHandler.sendErrorResponse(res, StatusCodes.INTERNAL_SERVER_ERROR, "Failed to retrieve role");
            });
    };

    create = async (req: Request, res: Response): Promise<void> => {
        console.log("Received request body:", req.body);
        const { name } = req.body || {};

        const role = new Role();
        role.name = name;

        const errors = await validate(role);
        if (errors.length > 0) {
            const errorMessages = errors.map((error) => Object.values(error.constraints || {}).join(", ")).join("; ");
            ResponseHandler.sendErrorResponse(res, StatusCodes.BAD_REQUEST, errorMessages);
            return;
        }

        const newRole = await this.roleRepository.save(role).catch((error) => {
            ResponseHandler.sendErrorResponse(res, StatusCodes.INTERNAL_SERVER_ERROR, "Failed to create role");
            throw error;
        });

        ResponseHandler.sendSuccessResponse(res, newRole, StatusCodes.CREATED);
    };

    delete = async (req: Request, res: Response): Promise<void> => {
        const id = Number(req.params.id);
        if (isNaN(id)) {
            ResponseHandler.sendErrorResponse(res, StatusCodes.BAD_REQUEST, "Invalid role ID");
            return;
        }

        const roleToDelete = await this.roleRepository.findOne({ where: { id: id } });
        if (!roleToDelete) {
            ResponseHandler.sendErrorResponse(res, StatusCodes.NOT_FOUND, `Role not found with ID: ${id}`);
            return;
        }

        await this.roleRepository
            .remove(roleToDelete)
            .then(() => {
                ResponseHandler.sendSuccessResponse(res, { message: `Role with ID ${id} deleted successfully` });
            })
            .catch((_error) => {
                ResponseHandler.sendErrorResponse(res, StatusCodes.INTERNAL_SERVER_ERROR, "Failed to delete role");
            });
    };

    update = async (req: Request, res: Response): Promise<void> => {
        const id = Number(req.params.id);
        const { name } = req.body || {};

        if (isNaN(id)) {
            ResponseHandler.sendErrorResponse(res, StatusCodes.BAD_REQUEST, "Invalid role ID");
            return;
        }

        const roleToUpdate = await this.roleRepository
            .findOneBy({ id })
            .then((role) => {
                if (role) return role;
                ResponseHandler.sendErrorResponse(res, StatusCodes.NOT_FOUND, `Role not found with ID: ${id}`);
                return null;
            })
            .catch((_error) => {
                ResponseHandler.sendErrorResponse(res, StatusCodes.INTERNAL_SERVER_ERROR, "Failed to retrieve role");
                return null;
            });
        if (!roleToUpdate) return;

        roleToUpdate.name = name;

        const errors = await validate(roleToUpdate);
        if (errors.length > 0) {
            const errorMessages = errors.map((error) => Object.values(error.constraints || {}).join(", ")).join("; ");
            ResponseHandler.sendErrorResponse(res, StatusCodes.BAD_REQUEST, errorMessages);
            return;
        }

        await this.roleRepository
            .save(roleToUpdate)
            .then((updatedRole) => {
                ResponseHandler.sendSuccessResponse(res, updatedRole);
            })
            .catch((_error) => {
                ResponseHandler.sendErrorResponse(res, StatusCodes.INTERNAL_SERVER_ERROR, "Failed to update role");
            });
    };
}
