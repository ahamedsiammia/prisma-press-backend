import { Response } from "express";
import { TResposeData } from "./type";

export const response =<T>(res:Response,dataT:TResposeData<T>)=>{
    const {data,message,statusCode,success,meta,error} = dataT;

    res.status(statusCode).json({
        success : success,
        status:statusCode,
        message:message,
        error : error,
        data:data
    })
}

