import Stripe from "stripe";
import config from "../../config";
import prisma from "../../lib/prisma";
import { stripe } from "../../lib/stripe";
import { handleChangeSubscription, handlecheckoutSesstion } from "./subscription.utils";

const createCheckoutSessionIntoDB =async(userId : string)=>{
        const transactionResult = await prisma.$transaction(async (tx)=>{
                const user = await tx.user.findUnique({
                    where : {
                        id : userId
                    },
                    include:{
                        subscriptions : true
                    }
                })

                let stripeCustomerId = user?.subscriptions?.stripeCustomerId

                if(!stripeCustomerId){
                    
                    const customer = await stripe.customers.create({
                        email : user?.email,
                        name : user?.name,
                        metadata : {userId : user?.id as string}
                    })

                    stripeCustomerId = customer.id
                }

                const session = await stripe.checkout.sessions.create({
                    line_items : [
                        {
                            price : `${config.stripe_product_price_id}`,
                            quantity: 1,
                        }
                    ],
                    mode :"subscription",
                    customer : stripeCustomerId,
                    payment_method_types : ["card","amazon_pay"],
                    success_url : `${config.app_url}/premium?success=true`,
                    cancel_url :  `${config.app_url}/payment?success=false`,
                    metadata : {
                        userId : user?.id as string
                    }

                })

                return session.url
        })

        return transactionResult
};  


const handleWebhook =async(payload : Buffer , signature : string)=>{
        const endpointSecret = config.stripe_webhook_secret
        const event = stripe.webhooks.constructEvent(
            payload,
            signature,
            endpointSecret
        )


        // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
     

    await handlecheckoutSesstion(event.data.object)


      // Then define and call a method to handle the successful payment intent.
      // handlePaymentIntentSucceeded(paymentIntent);
      break;
    case 'customer.subscription.updated':

        await handleChangeSubscription(event.data.object)

        break;
        // ... handle other event types
        case 'customer.subscription.deleted' :

            await handleChangeSubscription(event.data.object)

        break;
    default:
      console.log(`Unhandled event type ${event.type}`);

      break;
  }

}



const getSubscription = async (userId : string)=>{
    const isSubscriptionExist = await prisma.subscription.findUnique({
        where:{
            userId
        }
    });

    const isActive = isSubscriptionExist?.status === "ACTIVE" && isSubscriptionExist.currentPeriodEnd && new Date(isSubscriptionExist.currentPeriodEnd) > new Date();

    return {
        status : isSubscriptionExist?.status,
        isSubscribed : isActive,
        currentPeriodEnd : isSubscriptionExist?.currentPeriodEnd
    }
}




export const subscriptionService = {
    createCheckoutSessionIntoDB,
    handleWebhook,
    getSubscription
}