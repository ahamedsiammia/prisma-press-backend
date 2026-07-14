export type TData ={
    page : number;
    limit : number;
    total : number;
}

export type TResposeData<T> ={
    success : boolean;
    statusCode : number;
    message : string;
    data : T;
    meta ?: TData;
    error ?: any;
}

export interface payloadI {
        id : string;
        name : string;
        email : string;
        role: string;  
}

