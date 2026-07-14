import { NextFunction, Request, Response } from "express";
import prisma from "../lib/prisma";
import { SubscriptionStatus } from "../../generated/prisma/enums";

export const subscriptionGard =()=>{
    return async(req:Request,res:Response,next : NextFunction)=>{

const userId = req.user?.id;

const subscription = await prisma.subscription.findUnique({
    where : {
        userId
    }
});


if(!subscription){
    throw new Error("Pleas subscribed to get access to premium content")
}

if(subscription?.status !== SubscriptionStatus.ACTIVE){
    throw new Error("please subscribed again to get access to get premium content")
}

next()

}
}