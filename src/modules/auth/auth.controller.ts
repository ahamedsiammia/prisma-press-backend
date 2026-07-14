import { NextFunction, Request, Response } from "express";
import { response } from "../../utils/respose";
import  HttpStatus from "http-status";
import { authService } from "./auth.service";

const loginUser =async(req:Request,res:Response)=>{
    try {
        const user = await authService.loginUserIntoDB(req.body);

        const {accessToken,refreshToken}=user;

        res.cookie("accessToken",accessToken,{
            httpOnly: true,
            secure : false,
            sameSite: "none",
            maxAge : 1000 * 60 * 60 * 24  // 1 day or 24 hours
        })

        res.cookie("refreshToken",refreshToken,{
            httpOnly: true,
            secure : false,
            sameSite: "none",
            maxAge : 1000 * 60 * 60 * 24 * 7  // 7 day
        })

        response(res,{
            success:true,
            statusCode:HttpStatus.OK,
            message:"User Login Successfully",
            data:{user}
        })
        
    } catch (error:any) {
        response(res,{
        success : false,
        statusCode:HttpStatus.INTERNAL_SERVER_ERROR,
        message:"User Login Not Successfully",
        error: error.message,
        data :[]
    })
    }
};


const refreshToken = async(req:Request,res:Response,next : NextFunction) =>{
    try {

        const refreshToken = req.cookies?.refreshToken
        const result = await authService.refreshTokenIntoDB(refreshToken);

        res.cookie("accessToken",result.accessToken,{
            httpOnly: true,
            secure : false,
            sameSite: "none",
            maxAge : 1000 * 60 * 60 * 24  // 1 day or 24 hours
        })

        response(res,{
        success : true,
        statusCode:HttpStatus.OK,
        message:"Token Refresh Successfully",
        data : result
    })
        
    } catch (error:any) {
        response(res,{
        success : false,
        statusCode:HttpStatus.INTERNAL_SERVER_ERROR,
        message:"Token Refresh Not Successfully",
        error: error.message,
        data :[]
    })       
    }
};


export const authController ={
    loginUser,
    refreshToken
}