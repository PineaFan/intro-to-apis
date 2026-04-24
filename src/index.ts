import { Server } from "./server";
import { Router } from "express";
import { AppDataSource } from "./data-source";
import { RoleRouter } from "@/routers/role";
import { RoleController } from "@/controllers/role";
import { Role } from "@/entity/role";
import { UserRouter } from "@/routers/user";
import { UserController } from "@/controllers/user";
import { User } from "@/entity/user";

// Initialise the port
const DEFAULT_PORT = 8900;
const port = process.env.SERVER_PORT || DEFAULT_PORT;
if (!process.env.SERVER_PORT) {
    console.log("PORT environment variable is not set, defaulting to " + DEFAULT_PORT);
}
// Initialise the data source
const appDataSource = AppDataSource;
// Initialise routers
const roleRouter = new RoleRouter(Router(), new RoleController(AppDataSource.getRepository(Role)));
const userRouter = new UserRouter(Router(), new UserController(AppDataSource.getRepository(User)));

// Instantiate/start the server
const server = new Server(port, roleRouter, userRouter, appDataSource);
server.start();
