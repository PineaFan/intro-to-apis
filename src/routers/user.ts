import { Router } from "express";
import { UserController } from "@/controllers/user";

export class UserRouter {
    constructor(
        private router: Router,
        private userController: UserController
    ) {
        this.addRoutes();
    }
    getRouter(): Router {
        return this.router;
    }
    private addRoutes() {
        this.router.delete("/:id", this.userController.delete);
        this.router.get("/", this.userController.getAll);
        this.router.get("/email/:emailAddress", this.userController.getByEmail);
        this.router.get("/:id", this.userController.getById);
        this.router.post("/", this.userController.create);
        this.router.patch("/:id", this.userController.update);
    }
}
