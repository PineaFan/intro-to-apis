import express, { type Application, type Request, type Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { CustomRouter } from "./router";

export class Server {
    private readonly app: Application;
    private readonly port: number;
    private readonly router: CustomRouter;

    constructor(router: CustomRouter, port: number) {
        this.app = express();
        this.port = port;
        this.router = router;

        this.initialiseMiddleware();
        this.initialiseRoutes();
        this.initialiseErrorHandler();
    }

    private initialiseMiddleware(): void {
        this.app.use(express.json());
    }

    private initialiseErrorHandler(): void {
        this.app.use((req: Request, res: Response) => {
            const url = `${req.protocol}://${req.get("host")}${req.originalUrl}`;
            res.status(StatusCodes.NOT_FOUND).send(`Route ${url} not found`);
        });
    }

    private initialiseRoutes(): void {
        this.app.use("/api", this.router.getRouter());
    }

    public start(): void {
        this.app.listen(this.port, () => {
            console.log(`Server is running on port ${this.port}`);
        });
    }
}
