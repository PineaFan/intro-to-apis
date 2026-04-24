import { Router, type Request, type Response } from "express";
import { StatusCodes } from "http-status-codes";

export class CustomRouter {
    constructor(private router: Router) {
        this.addRoutes();
    }

    getRouter(): Router {
        return this.router;
    }

    private addRoutes() {
        this.router.get("/", (_req: Request, res: Response) => {
            res.status(StatusCodes.OK).send("reached index");
        });

        this.router.get("/other", (_req: Request, res: Response) => {
            res.status(StatusCodes.OK).send("reached other");
        });
    }
}
