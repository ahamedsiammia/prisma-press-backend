import Stripe from "stripe";
import { SubscriptionStatus } from "../../../generated/prisma/enums";
import prisma from "../../lib/prisma";
import { stripe } from "../../lib/stripe";

export const getPeriodEnd =(payload : Stripe.Subscription)=>{
          const currentPeriodEndMiliSceond = payload.items.data[0]?.current_period_end as number;

      const currentPeriodEnd = new Date(currentPeriodEndMiliSceond * 1000)
      return currentPeriodEnd
}


export const handlecheckoutSesstion =async(session : Stripe.Checkout.Session)=>{
      const userId = session.metadata?.userId;

      const stripeCustomerId = session.customer as string;

      const stripeSubscriptionId = session.subscription as string;

      if(!userId || !stripeCustomerId || !stripeSubscriptionId){
        throw new Error("Webhook fail!")
      };


      const stripeSubscription = await stripe.subscriptions.retrieve(stripeSubscriptionId)


      const currentPeriodStarts = stripeSubscription.items.data[0]?.current_period_start;


      const currentPeriodEnd = getPeriodEnd(stripeSubscription)


      await prisma.subscription.upsert({
            where:{
                userId
            },
            create:{
                userId,
                stripeCustomerId,
                stripeSubscriptionId,
                status : "ACTIVE",
                currentPeriodEnd
            },

            update:{
                stripeCustomerId,
                stripeSubscriptionId,
                status : "ACTIVE",
                currentPeriodEnd
            }
      })
}


export const handleChangeSubscription = async(payload : Stripe.Subscription)=>{
        const stripeSubscriptionId = payload.id;


        const status = payload.status === "active" 
                       ? SubscriptionStatus.ACTIVE 
                       : payload.status === "trialing" 
                       ? SubscriptionStatus.ACTIVE 
                       : payload.status === "canceled" 
                       ? SubscriptionStatus.CANCELED 
                       : SubscriptionStatus.EXPIRED

        const currentPeriodEnd = getPeriodEnd(payload);

        const isSubscriptionExist = await prisma.subscription.findUnique({
            where :{
                stripeSubscriptionId 
            }
        });

        if(!isSubscriptionExist){
            console.log(`webhook : No Subscription found for subscription id ${stripeSubscriptionId}`);

            return;
        }

        await prisma.subscription.update({
            where:{
                stripeSubscriptionId
            },
            data : {
                 status,
                 currentPeriodEnd
            }
        })
}   