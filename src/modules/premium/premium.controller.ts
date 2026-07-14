import { Request, Response } from "express";
import { response } from "../../utils/respose";
import  HttpStatus  from "http-status";
import { premiumServices } from "./premium.service";


const getPremiumContent =async(req:Request,res:Response)=>{

    const result = await premiumServices.getPremiumContent()

    response(res,{
        success : true,
        statusCode: HttpStatus.OK,
        message : "Premium Content Retrived Successfully",
        data : {result}
    })
};


export const premiumController ={
    getPremiumContent,
}