import bcrypt from "bcryptjs";
import prisma from "../../lib/prisma";
import { registerUserI } from "./user.interface";


const registerUserIntoDB = async (payload : registerUserI) =>{
    const {name,email,password,profilePhoto} = payload ;

    const isUserExit = await prisma.user.findUnique({
        where:{email}
    });

    if(isUserExit){
        throw new Error("User with this email already exits!")
    };

    const hashedPassword = await bcrypt.hash(password,10);

    const createUser = await prisma.user.create({
        data:{
            name,
            email,
            password:hashedPassword
        }
    });

    await prisma.profile.create({
        data:{
            userId : createUser.id,
            profilePhoto
        }
    });

    const user = await prisma.user.findUnique({
        where:{
            id : createUser.id,
            email : createUser.email || email
        },
        omit:{
            password:true
        },
        include:{
            profile : true,
        },
    });

    return user
};

const getMyProfileDB = async(userId : string)=>{
    const profile = await prisma.profile.findUnique({
        where:{
            userId :userId
        }
        ,include:{
            user: {
                omit : {
                    password : true
                }
            },
        },
    });
    return profile
}


const updateMyProfileDB =async(userId : string,payload: any)=>{
    const {profilePhoto,bio} = payload;

    const updatedUser = await prisma.profile.update({
        where:{
            userId: userId
        },
        data:{
            profilePhoto : profilePhoto,
            bio : bio
        },
        
    });

    return updatedUser
}

export const userService ={
    registerUserIntoDB,
    getMyProfileDB,
    updateMyProfileDB
}