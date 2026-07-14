import { postStatus } from "../../../generated/prisma/enums";
import { PostWhereInput } from "../../../generated/prisma/models";

export interface IcreatePostPayload {
    title : string;
    content : string;
    thumbnail : string;
    isFeatured ?: boolean;
    isPremium ?: boolean;
    status ?: postStatus;
    tags : string[]
}


export interface IpudatePostPayload {
    title ?: string;
    content ?: string;
    thumbnail ?: string;
    status ?: postStatus;
    tags ?: string[]
}

export interface IPostQuery extends PostWhereInput{
    page ?: string;
    limit ?: string;
    sortOrder ?: string;
    sortBy ?:string;
    serarchTerm ?: string;
}