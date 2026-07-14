import { NextFunction, Request, Response } from "express";
import { Role } from "../../generated/prisma/enums";
import { jwtUtils } from "../utils/jwt";
import config from "../config";
import { response } from "../utils/respose";
import prisma from "../lib/prisma";
import  HttpStatus  from "http-status";
import { payloadI } from "../utils/type";

declare global {
  namespace Express {
    interface Request {
      user?: {
        name: string;
        email: string;
        id: string;
        role: Role;
      };
    }
  }
}


export const auth = (...requierdRole: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies.accessToken ?  req.cookies.accessToken
    : req.headers.authorization?.startsWith("Bearer")
        ? req.headers.authorization?.split(" ")[1] : req.headers.authorization;
        

    if (!token) {
      throw new Error(
        "Your not Logged In . Please Logged in to access to this Resource.",
      );
    }

    const verifyToken = await jwtUtils.varifyToken(
      token,
      config.jwt_access_secret as string,
    );

    // console.log(verifyToken);

    if (!verifyToken.success && verifyToken.data !== undefined) {
      throw new Error(verifyToken.message);
    }

    const {email,id,name,role } = verifyToken.data! 
    if (!requierdRole.includes(role as Role)) {
      return response(res, {
        success: false,
        statusCode: HttpStatus.FORBIDDEN,
        message: "You Have don't access For Route",
        data: [],
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id,
        name,
        email,
        role :role as Role,
      },
    });

    if (!user) {
      response(res, {
        success: false,
        statusCode: HttpStatus.NOT_FOUND,
        message: "User Not Exist",
        data:[]
      });
    }

    if (user?.activeStatus === "BLOCKED") {
      response(res, {
        success: false,
        statusCode: HttpStatus.NOT_FOUND,
        message: "Your account has been blocked. please contact support.",
        data:[]
      });
    }

    req.user  = {
      id: id,
      name: name,
      email: email,
      role: role as Role,
    };

    next();
};
};
