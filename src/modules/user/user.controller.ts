import { Request, Response } from "express";
import  HttpStatus from "http-status";
import { userService } from "./user.service";
import { response } from "../../utils/respose";



const registerUser = async (req:Request,res:Response)=>{

   try {
     const user = await userService.registerUserIntoDB(req.body);

    response(res,{
        success : true,
        statusCode:HttpStatus.CREATED,
        message:"User Created Successfully",
        data :{   user  }
    })

   } catch (error:any) {
        response(res,{
        success : false,
        statusCode:HttpStatus.INTERNAL_SERVER_ERROR,
        message:"User Created Not Successfully",
        error: error.message,
        data :[]
    })


  }

};

const getMyProfile = async(req:Request,res:Response)=>{
    try {
        // const {accessToken} = req.cookies;

        // const verifyToken = await jwtUtils.varifyToken(accessToken,config.jwt_access_secret as string);

        // console.log(req.user,"this is request user");

        // if(typeof verifyToken === "string"){
        //     throw new Error(verifyToken)
        // }
        // const {id } = verifyToken;
        const profile = await userService.getMyProfileDB( req.user?.id as string);

        response(res,{
            success:true,
            statusCode:HttpStatus.OK,
            message:"User Profile Retrived Successfully",
            data :{profile}
        })
        
    } catch (error:any) {
        response(res,{
        success : false,
        statusCode:HttpStatus.INTERNAL_SERVER_ERROR,
        message:"User Created Not Successfully",
        error: error.message,
        data :[]
    })


  }
}


const updateProfile =async(req:Request,res:Response)=>{
    const userId = req.user?.id as string;
    const payload = req.body; 
    try {
        const updatedProfile = await userService.updateMyProfileDB(userId,payload);
        response(res,{
            success: true,
            statusCode:HttpStatus.OK,
            message :"Your Profile Update Successfully",
            data:{
                updatedProfile
            }
        })
    } catch (error:any) {
        response(res,{
        success : false,
        statusCode:HttpStatus.INTERNAL_SERVER_ERROR,
        message:"User Created Not Successfully",
        error: error.message,
        data :[]
    })

}
}

export const userController ={
    registerUser,
    getMyProfile,
    updateProfile
}