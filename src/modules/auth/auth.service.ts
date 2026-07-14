import bcrypt from "bcryptjs";
import prisma from "../../lib/prisma";
import { loginI } from "./auth.interface";
import config from "../../config";
import { jwtUtils } from "../../utils/jwt";
import { payloadI } from "../../utils/type";

const loginUserIntoDB =async(payload:loginI)=>{
    const {email,password} = payload;

    const exitUserIntoDB = await prisma.user.findUnique({
        where :{email},
    });
    if(!exitUserIntoDB){
        throw new Error("Your Email Not Match. proved valid email!")
    }

    const hashed = exitUserIntoDB?.password as string

    const chackPassword =await bcrypt.compare(password,hashed)

    if(!chackPassword){
        throw new Error("Invalid Password!")
    }

    const jwtPayload ={
        id : exitUserIntoDB.id,
        name : exitUserIntoDB.name,
        email : exitUserIntoDB.email,
        role: exitUserIntoDB.role,
    }
 
    const accessToken = await jwtUtils.createToken(jwtPayload,config.jwt_access_secret as string ,config.jwt_access_expires_in as number);


    const refreshToken = await jwtUtils.createToken (jwtPayload,config.jwt_refresh_secret as string ,config.jwt_refresh_expires_in as number);

    return {...exitUserIntoDB,accessToken:accessToken,refreshToken:refreshToken}
};


const refreshTokenIntoDB = async(refreshToken:string)=>{
    const verifyRefreshToken  =await jwtUtils.varifyToken(refreshToken,config.jwt_refresh_secret as string);

    if(!verifyRefreshToken.success && verifyRefreshToken.data !== undefined){
        throw new Error(verifyRefreshToken.message)
    };

    const {id}  = verifyRefreshToken.data as payloadI
    const user = await prisma.user.findUnique({
        where:{
            id:id
        }
    })

    if(user?.activeStatus === "BLOCKED"){
        throw new Error("User is Blocked")
    };

    const payload  ={
        id,
        name : user?.name  ,
        email : user?.email  ,
        role : user?.role ,
    };


    const accessToken = await jwtUtils.createToken(payload as payloadI,config.jwt_access_secret as string,config.jwt_access_expires_in as number);

    return {accessToken}
};

export const authService ={
    loginUserIntoDB,
    refreshTokenIntoDB
}