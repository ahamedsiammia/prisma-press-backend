import { Router } from "express";
import { postController } from "./post.controller";
import { auth } from "../../middlewares/auth";
import { Role } from "../../../generated/prisma/enums";

const router = Router();

router.post("/",auth(Role.ADMIN,Role.AUTHOR,Role.USER),postController.createPost);

router.get("/all-post",postController.getAllpost)

router.get("/my-post",auth(Role.USER),postController.getMyPost)

router.get("/stats",postController.getPostsStats)

router.get("/:id",auth(Role.ADMIN,Role.AUTHOR,Role.USER),postController.getSinglePost);






router.patch("/:postId",auth(Role.ADMIN,Role.USER),postController.updatePost)

router.delete("/:postId",auth(Role.ADMIN,Role.USER),postController.deletePost)





export const postRouter = router