import { Request, Response } from "express";
import { subscriptionService } from "./subscription.service";
import { response } from "../../utils/respose";
import  HttpStatus  from "http-status";

const createCheckoutSession =async(req:Request,res:Response)=>{

    const userId = req.user?.id;

    const result = await subscriptionService.createCheckoutSessionIntoDB(userId as string);

    response(res,{
        success : true,
        statusCode : HttpStatus.OK,
        message : "Checkout completed successfully",
        data : result
    })

};


const handleWebhook =async(req:Request,res:Response)=>{
    const event = req.body as Buffer;
    const signature = req.headers['stripe-signature']!;

    await subscriptionService.handleWebhook(event , signature as string)

    response(res,{
        success : true,
        statusCode : 200,
        message : "Webhook Triggered successfully",
        data : null
    })

}


const getSubscriptionStatus =async(req:Request,res:Response)=>{
    const userId = req.user?.id;

    const result = await subscriptionService.getSubscription(userId as string);

    response(res,{
        success : true,
        statusCode : HttpStatus.OK,
        message : "Subscription Status Retrived successfully",
        data : {result}
    })
}


export const subscriptionController ={
    createCheckoutSession,
    handleWebhook,
    getSubscriptionStatus
}