import { type Response } from "express";
import { Logger } from "@/helpers/logger";
import { StatusCodes } from "http-status-codes";

export class ResponseHandler {
    static sendErrorResponse(
        res: Response,
        statusCode: number,
        message: string = "Unexpected error" // fallback/default value
        // Metadata can be added as optional
    ): Response {
        const timestamp = new Date().toISOString();
        Logger.error(`[Error]: ${message}`, `${timestamp}`);
        const errorResponse = {
            error: {
                message: message,
                status: statusCode,
                timestamp: timestamp
                // Include metadata in the response
            }
        };
        return res.status(statusCode).contentType("application/json").send(errorResponse);
    }

    static sendSuccessResponse(
        res: Response,
        data: any,
        statusCode: number = StatusCodes.OK // fallback/default value
        // Metadata can be added as optional
    ): Response {
        const successResponse = {
            data: data
            // Include metadata here if needed
        };
        return res.status(statusCode).contentType("application/json").send(successResponse);
    }
}
