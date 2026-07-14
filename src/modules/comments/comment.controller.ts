import { Request, Response } from "express";
import { commentService } from "./comment.service";
import { response } from "../../utils/respose";
import  HttpStatus  from "http-status";

const createComment =async(req:Request,res:Response)=>{
    try {
        const postId = req.params.postId;
        const authorId = req.user?.id;
        const payload  = req.body ;

        const result = await commentService.createCommentIntoDB(authorId as string,postId as string,payload)
        
        response(res,{
            success : true,
            statusCode : HttpStatus.OK,
            message : "Your Comment  Created Successfully",
            data : result
        })
    } catch (error:any) {
        response(res,{
        success : false,
        statusCode:HttpStatus.INTERNAL_SERVER_ERROR,
        message:"Comment Created Not Successfully",
        error: error.message,
        data :[]
    })

}
};

export const commentController = {
    createComment
};