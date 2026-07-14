import { NextFunction, Request, Response } from "express"
import { response } from "../utils/respose"

export const globalErrorHandlear = (err : any ,req:Request,res:Response,next : NextFunction)=>{
    response(res,{
        success : false,
        statusCode : 500,
        message : err.message,
        data : []
    })
}