import express, { type Request, type Response } from "express";
import { DataSource } from "typeorm";
import { RoleRouter } from "@/routers/role";
import { StatusCodes } from "http-status-codes";
import { Logger } from "@/helpers/logger";
import { ResponseHandler } from "@/helpers/response-handler";
import morgan, { type StreamOptions } from "morgan";
import type { UserRouter } from "./routers/user";

export class Server {
    private readonly app: express.Application;

    constructor(
        private readonly port: string | number,
        private readonly roleRouter: RoleRouter,
        private readonly userRouter: UserRouter,
        private readonly appDataSource: DataSource
    ) {
        this.app = express();
        this.initialiseMiddlewares();
        this.initialiseRoutes();
        this.initialiseErrorHandling();
    }

    private initialiseMiddlewares() {
        this.app.use(express.json());

        const morganStream: StreamOptions = {
            write: (message) => Logger.info(message.trim())
        };

        this.app.use(morgan("combined", { stream: morganStream }));
    }

    private initialiseRoutes() {
        this.app.use("/api/roles", this.roleRouter.getRouter());
        this.app.use("/api/users", this.userRouter.getRouter());
    }

    private initialiseErrorHandling() {
        this.app.use((req: Request, res: Response) => {
            const requestedUrl = `${req.protocol}://${req.get("host")}${req.originalUrl}`;
            ResponseHandler.sendErrorResponse(res, StatusCodes.NOT_FOUND, "Route " + requestedUrl + " not found");
        });
    }

    async start() {
        await this.initialiseDataSource();
        this.app.listen(this.port, () => {
            Logger.info(`Server running on http://localhost:${this.port}`);
        });
    }

    private async initialiseDataSource() {
        this.appDataSource
            .initialize()
            .then(() => {
                Logger.info("Data Source initialised");
            })
            .catch((error) => {
                Logger.error("Error during Data Source initialisation", error);
                throw error;
            });
    }
}
