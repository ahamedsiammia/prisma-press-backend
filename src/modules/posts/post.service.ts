import { commentStatus, postStatus } from "../../../generated/prisma/enums";
import { PostWhereInput } from "../../../generated/prisma/models";
import prisma from "../../lib/prisma";
import { IcreatePostPayload, IPostQuery, IpudatePostPayload } from "./post.interface";

const createPostIntoDB = async (payload:IcreatePostPayload,userId : string)=>{

    const user = await prisma.user.findUniqueOrThrow({
        where:{
            id : userId
        },
        include:{
            subscriptions : true
        }
    });

    if(payload.isPremium && user.subscriptions?.status !== "ACTIVE"){
        throw new Error ("You can't premium user.so you can't create premium content.")
    }


    const result = await prisma.post.create({
        data : {
            ...payload  ,
            authorId : userId
        }
    });

    return result;
};

const getAllpostIntoDb=async(query : IPostQuery)=>{
    // console.log("Service page query",query);
    const limit = query.limit ? Number(query.limit) : 10;
    const page  = query.page ? Number(query.page) : 1 ;
    const skip = (page - 1) * limit;
    const sortBy = query.sortBy ? query.sortBy : "createdAt";
    const sortOrder = query.sortOrder ? query.sortOrder : "desc"

    const andCondition : PostWhereInput[] = [];

    if(query.serarchTerm){
        andCondition.push({
            OR : [
                {
                    title : {
                        contains : query.serarchTerm,
                        mode : "insensitive"
                    },
                    content :{
                        contains : query.serarchTerm,
                        mode : "insensitive"
                    }
                }
            ]
        })
    };

    if(query.title){
        andCondition.push({
            title : query.title
        })
    };
    
    if(query.content){
        andCondition.push({
            content : query.content
        })
    }

    andCondition.push({
        isPremium : false
    })

    const posts = await prisma.post.findMany({
        // where:{
        //     title :"My First Post",
        //     content : "ronaldo"
        // },

        // where :{
        //     AND:[
        //         {
        //             title : "My First Post"
        //         },
        //         {
        //             content :"Ronaldo"
        //         },
        //     ]
        // },

        // where:{
        //     title:{
        //         contains: "ronaldo",
        //         mode : "insensitive"
        //     },
        //     //  x -> not ideat for partial match
        //     content:{
        //         contains:"Ronaldo"
        //     }
        // },

        // searching // partial match with OR operator 

        // where:{
        //     OR:[
        //         {
        //             title : {
        //                 contains:"Ron",
        //                 mode : "insensitive"
        //             }
        //         },
        //         {
        //             content : {
        //                 contains : "aldo",
        //                 mode : "insensitive"
        //             }
        //         }
        //     ]
        // },

        //  Combining Search (OR operator)  and filtering (AND operator)
        // where :{
        //     // searching and filtering combining 
        //     AND:[ 
        //         {
        //             // searching 
        //             OR:[
        //                 {
        //                     title:{
        //                         contains:"trano Ronaldo",
        //                         mode :"insensitive"
        //                     }
        //                 },
        //                 {
        //                     content:{
        //                         contains :"ron",
        //                         mode : "insensitive"
        //                     }
        //                 }
        //             ]
        //         },
        //         // filtering
        //         {
        //             content:"Ronaldo"
        //         }
        //     ]
        // },

        // take:2,
        // skip : 1,
        // // skip : (page -1) * take 

        // // sorting 
        // orderBy:{
        //     createdAt: "asc",
        //     updatedAt : "desc"
        // },

        // searching and filtering 
        where : {
            // AND:[

            //     query.serarchTerm ? {
            //         OR :[
            //             {
            //                 title : {
            //                     contains : query.serarchTerm,
            //                     mode : "insensitive"
            //                 }
            //             },
            //             {
            //                 content : query.serarchTerm,
            //                 mode : query.content
            //             }
            //         ]
            //     } :{},

            //     query.title ? {title : query.title} : {},

            //     query.content ? { content : query.content } : {}
            // ]

            AND : andCondition
        },
        
        // Dynamic Pagination 
        take : limit,
        skip : skip,

        orderBy : {
            [sortBy] : sortOrder
        },
        include:{
            author : {
                omit:{
                    password : true
                }
            },
            comments : true
        }
    });

    const totalPageCount = await prisma.post.count({
        where :{
            AND  : andCondition
        }
    })

    return {
        data : posts,
        meta : {
            page : page,
            limit : limit,
            totalPage :Math.ceil(totalPageCount/limit)
        }
    }
}


const getSinglePostIntoDB = async(postId : string)=>{

    const transactionResult = await prisma.$transaction(
        async(tx)=>{
            await prisma.post.update({
                where:{
                    id : postId
                },
                data:{
                    views:{
                        increment: 1
                    }
                }
            });

            // throw new Error("fake error")

            const posts = tx.post.findUniqueOrThrow({
                where:{
                    id : postId,
                    isPremium : false
                },
                include:{
                    author:{
                        omit:{
                            password : true
                        }
                    },
                    comments:{
                        where :{
                            status : commentStatus.APPROVED
                        },
                        orderBy:{
                            updatedAt : "desc"
                        }
                        
                    },
                    _count:{
                        select:{
                            comments: true
                        }
                    }
                }
                
            });

            return posts
        }
    )

    return transactionResult
}   


const getMyPostIntoDB = async(userId: string)=>{
    const myposts = await prisma.post.findMany({
        where:{
            authorId:userId,
        },
        include:{
            comments: true,
            author:{
                omit:{
                    password:true
                }
            },
            _count:{
                select:{
                    comments:true
                }
            }
        }
    });

    return myposts
}


const updatePostIntoDB = async(postId : string , payload : IpudatePostPayload, authorId : string , isAdmin : boolean)=>{
    const post = await prisma.post.findUniqueOrThrow({
        where : {
            id : postId
        }
    });

    if(!isAdmin && post.authorId !== authorId){
        throw new Error("Your are not the owner of this post!")
    };

    const update = await prisma.post.update({
        where:{
            id : postId
        },
        data: payload,
        include:{

            comments: true,
            author:{
                omit:{
                    password:true
                }
            }
        }
    });

    return update
}


const deletePostIntoDB = async(postId:string,authorId:string,isAdmin:boolean)=>{

        const post = await prisma.post.findUnique({
        where : {
            id : postId
        }
    });
    if(!post){
        throw new Error("This Post Is Not Exist")
    }
    if(!isAdmin && post.authorId !== authorId){
        throw new Error("Your are not the owner of this post!")
    };

    const result = await prisma.post.delete({
        where:{
            id : postId
        }
    });

    return result
};



const getPostsStats =async()=>{
    const transactionResult = await prisma.$transaction(
        async(tx)=>{
 
          const [
                totalPost,
                totalPublishedPost,
                totalDraftPost,
                totalArchivedPost,
                totalComments,
                totalAprovedComment,
                totalRejectComment,
                totalPostViewsaggre,
            ] =  await Promise.all([
                
           await tx.post.count(),

           await tx.post.findMany({
                where:{
                    status : postStatus.PUBLISHED
                }
            }),

             await tx.post.findMany({
                where:{
                    status : postStatus.DRAFT
                }
            }),

            await tx.post.findMany({
                where : {
                    status : postStatus.ARCHIVED
                }
            }),

             await tx.comment.count(),


             await tx.comment.findMany({
                where:{
                    status : commentStatus.APPROVED
                }
            }),

            await tx.comment.findMany({
                where : {
                    status : commentStatus.REJECT
                }
            }),

            await tx.post.aggregate({
                _sum:{
                    views : true
                }
            })

            ])
       
       
        return {
        totalPost,
        totalPublishedPost,
        totalArchivedPost,
        totalDraftPost,
        totalComments,
        totalAprovedComment,
        totalRejectComment,
        totalPostViews :  totalPostViewsaggre._sum.views
    }
        }

        
    )

    return transactionResult
}


export const postService = {
    createPostIntoDB,
    getAllpostIntoDb,
    getSinglePostIntoDB,
    getMyPostIntoDB,
    updatePostIntoDB,
    deletePostIntoDB,
    getPostsStats
}