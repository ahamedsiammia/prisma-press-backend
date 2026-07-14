import prisma from "../../lib/prisma";
import { commentI } from "./comment.interface";

const createCommentIntoDB =async(authorId:string,postId : string , payload : commentI)=>{

    const {content} = payload;

// console.log("THIS IS post id ", postId);

    const isExistPost = await prisma.post.findUnique({
        where : {
            id : postId
        }
    });

    if(!isExistPost){
        throw new Error("Post Cannot Found")
    }


    const createPost = await prisma.comment.create({
        data:{
            comment: content ,
            postId : postId,
            authorId : authorId
        }
    })

    return createPost
};

export const commentService ={
    createCommentIntoDB
}