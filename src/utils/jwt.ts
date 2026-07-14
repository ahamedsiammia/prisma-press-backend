    import { SignOptions } from "jsonwebtoken";
    import  Jwt from "jsonwebtoken";
import { payloadI } from "./type";

const createToken =async(payload:payloadI,secret:string,expiresIn:number)=>{

        if(!secret && secret === undefined){
            throw new Error("Please Provied Secret")
        }
        const token = await Jwt.sign(payload,secret,{
            expiresIn:expiresIn
        });

     return token   
};

const varifyToken = async(token:string,secret:string)=>{
    try {
        const varifyedToken = await Jwt.verify(token,secret)

        return {
            success:true,
            data : varifyedToken as payloadI
        }
    } catch (error : any) {
        return {
            success : false,
            message : error.message
        }
    }
}

export const jwtUtils ={
    createToken,
    varifyToken
}
