import { NextFunction, Request, Response, Router } from "express";
import { auth } from "../../middlewares/auth";
import { Role } from "../../../generated/prisma/enums";
import { premiumController } from "./premium.controller";
import { subscriptionGard } from "../../middlewares/subscription.gard";

const router = Router();

router.get("/",auth(Role.ADMIN,Role.USER,Role.AUTHOR),subscriptionGard(),premiumController.getPremiumContent);

export const premiumRoutes = router;