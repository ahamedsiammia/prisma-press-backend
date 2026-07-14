import cookieParser from "cookie-parser";
import express ,{ Application, NextFunction, Request, Response } from "express";
import cors from "cors"
import config from "./config";
import prisma from "./lib/prisma";
import  HttpStatus, { status }  from "http-status";
import bcrypt from "bcryptjs";
import { authRouter } from "./modules/user/user.route";
import { authUserLogin } from "./modules/auth/auth.route";
import { postRouter } from "./modules/posts/post.route";
import { commentRouter } from "./modules/comments/comment.route";
import { notFound } from "./middlewares/notFound";
import { response } from "./utils/respose";
import { globalErrorHandlear } from "./middlewares/globalErrorHandlear";
import { subscriptionRoute } from "./modules/subscription/subscription.route";
import { stripe } from "./lib/stripe";
import { premiumRoutes } from "./modules/premium/premium.route";


const app : Application = express();
app.use(cors({
        origin: config.app_url,

}))

const endpointSecret = config.stripe_webhook_secret


// app.post("/api/subscription/webhook",express.raw({type : 'application/json'}),
// (request,response)=>{
   
//    let event;
//    console.log(request.body,"stripe request body");
//    console.log(request.headers,"stripe request HEADERS");

//   if (endpointSecret) {
//     // Get the signature sent by Stripe
//     const signature = request.headers['stripe-signature']!;
//     try {
//       event = stripe.webhooks.constructEvent(
//         request.body,
//         signature,
//         endpointSecret
//       );
//     } catch (err:any) {
//       console.log(`⚠️ Webhook signature verification failed.`, err.message);
//       return response.sendStatus(400);
//     }

//         console.log(event,"event after try block");
//   // Handle the event
//   switch (event.type) {
//     case 'payment_intent.succeeded':
//       const paymentIntent = event.data.object;
//       // Then define and call a method to handle the successful payment intent.
//       // handlePaymentIntentSucceeded(paymentIntent);
//       break;
//     case 'payment_method.attached':
//       const paymentMethod = event.data.object;
//       // Then define and call a method to handle the successful attachment of a PaymentMethod.
//       // handlePaymentMethodAttached(paymentMethod);
//       break;
//     // ... handle other event types
//     default:
//       console.log(`Unhandled event type ${event.type}`);
//   }

//   // Return a response to acknowledge receipt of the event
//   response.json({received: true});
//   }
// })

app.use("/api/subscription/webhook", express.raw({type : 'application/json'}))

app.use(express.json());
app.use(express.urlencoded({extended : true}));
app.use(cookieParser())


app.get("/",async(req:Request,res:Response)=>{
    res.status(200).json({
        success:true,
        message:"Welcome to our Prisma Perss Backend Project",
        builder : "Siam Ahamed"
    })
});


app.use("/api/user",authRouter);

app.use("/api/user",authUserLogin)

app.use("/api/posts",postRouter);

app.use("/api/comments",commentRouter);

app.use("/api/subscription", subscriptionRoute);

app.use("/api/premium",premiumRoutes)


app.get("/api/users", async(req:Request,res:Response)=>{
    const result = await prisma.user.findMany();
    res.send(result)
})

app.get("/api/users/profile", async(req:Request,res:Response)=>{
    const result = await prisma.profile.findMany();
    res.send(result)
})

// app.use((req:Request,res:Response)=>{
//     res.status(404).json({
//         success : false ,
//         message : "Page Not Found",
//         path : req.originalUrl,
//         date : Date()
//     })
// })

app.use(notFound)

app.use(globalErrorHandlear)




export default app;