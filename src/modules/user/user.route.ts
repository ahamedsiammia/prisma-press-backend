import { Request, Response, Router } from "express";
import { Role } from "../../../generated/prisma/enums";
import { auth } from "../../middlewares/auth";
import { userController } from "./user.controller";

const router = Router();


router.post("/register",userController.registerUser);


router.get("/me",
//   async (req: Request, res: Response, next: NextFunction) => {
//     console.log(req.cookies);
//     const { accessToken } = req.cookies;

//     const verifyToken = await jwtUtils.varifyToken(
//       accessToken,
//       config.jwt_access_secret as string,
//     );

//     if (typeof verifyToken === "string") {
//       throw new Error(verifyToken);
//     }

//     const { id, name, role, email } = verifyToken;

//     const requierdRole = [Role.ADMIN, Role.AUTHOR, Role.USER];

//     if (!requierdRole.includes(role)) {
//       return response(res, {
//         success: false,
//         statusCode: HttpStatus.FORBIDDEN,
//         message: "You Have don't access For Route",
//         data: [],
//       });
//     }

//     req.user = {
//       id: id,
//       name: name,
//       email: email,
//       role: role,
//     };

//     next();
//   },
auth(Role.ADMIN,Role.AUTHOR,Role.USER),
  userController.getMyProfile,
);


router.put("/my-profile",auth(Role.ADMIN,Role.AUTHOR,Role.USER),userController.updateProfile)

export const authRouter = router;
