import { Router } from "express";
import { auth } from "../../middlewares/auth";
import { Role } from "../../../generated/prisma/enums";
import { commentController } from "./comment.controller";

const router = Router();


router.post("/:postId",auth(Role.ADMIN,Role.USER,Role.AUTHOR),commentController.createComment)





export const commentRouter = router