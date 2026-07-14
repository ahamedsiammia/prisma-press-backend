import { Request, Response } from "express";
import { postService } from "./post.service";
import { response } from "../../utils/respose";
import HttpStatus from "http-status";

const createPost = async (req: Request, res: Response) => {
  try {
    const payload = req.body;
    const userId = req.user?.id as string;

    const result = await postService.createPostIntoDB(payload, userId);

    response(res, {
      success: true,
      statusCode: HttpStatus.CREATED,
      message: "Your Post Created Successfully",
      data: result,
    });
  } catch (error: any) {
    response(res, {
      success: false,
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: "Your Post Created Not Successfully",
      error: error.message,
      data: [],
    });
  }
};



const getAllpost = async (req: Request, res: Response) => {
  try {
    const query = req.query;
    const result = await postService.getAllpostIntoDb(query);

    response(res, {
      success: true,
      statusCode: HttpStatus.CREATED,
      message: " Post Retrived Successfully",
      data: result,
    });
  } catch (error: any) {
    response(res, {
      success: false,
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: "Post Retrived Not Successfully",
      error: error.message,
      data: [],
    });
  }
};

const getSinglePost = async (req: Request, res: Response) => {
  try {
    const id = req.params?.id;

    if (!id) {
      response(res, {
        success: true,
        statusCode: HttpStatus.NOT_FOUND,
        message: " Post Post Id Required In Params",
        data: [],
      });
    }

    const result = await postService.getSinglePostIntoDB(id as string);

    response(res, {
      success: true,
      statusCode: HttpStatus.OK,
      message: " Post Retrived Successfully",
      data: result,
    });
  } catch (error: any) {
    response(res, {
      success: false,
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: " Post Retrived Not Successfully",
      error: error.message,
      data: [],
    });
  }
};

const getMyPost = async (req: Request, res: Response) => {
    
    try {
      const userId = req.user?.id;

      // console.log("this is user idewff",req.user);

    if (!userId) {
    return  response(res, {
        success: true,
        statusCode: HttpStatus.NOT_FOUND,
        message: " Post Post Id Required In Params",
        data: [],
      });
    }

    const result = await postService.getMyPostIntoDB(userId as string);

   return response(res, {
      success: true,
      statusCode: HttpStatus.OK,
      message: " Post Retrived Successfully",
      data: result,
    });

  } catch (error: any) {
   return response(res, {
      success: false,
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: " Post Retrived Not Successfully",
      error: error.message,
      data: [],
    });
  }
};

const updatePost =async(req:Request,res:Response)=>{
    const authorId = req.user?.id;
    const isAdmin = req.user?.role === "ADMIN";
    const postId = req.params?.postId;
    const payload = req.body;

    const result = await postService.updatePostIntoDB(postId as string ,payload,authorId as string,isAdmin);

    response(res,{
        success : true,
        statusCode : HttpStatus.OK,
        message : "Post Updated Successfully",
        data: result
    })
};

const deletePost =async(req:Request,res:Response)=>{
    const authorId = req.user?.id;
    const isAdmin = req.user?.role === "ADMIN";
    const postId = req.params?.postId;

    const result = await postService.deletePostIntoDB(postId as string,authorId as string,isAdmin);
    response(res,{
        success : true,
        statusCode : HttpStatus.OK,
        message : "Post Delete Successfully",
        data: result
    })

}


const getPostsStats = async(req:Request,res:Response)=>{
  const result = await postService.getPostsStats();

  response(res,{
    success : true,
    statusCode : HttpStatus.OK,
    message : "Post Stats  Retrieved Successfully",
    data : result
  });
}

export const postController = {
  createPost,
  getAllpost,
  getSinglePost,
  getMyPost,
  updatePost,
  deletePost,
  getPostsStats
};
