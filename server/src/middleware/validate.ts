import {Request,Response,NextFunction} from 'express';
import {ZodSchema} from 'zod';
export function validate(schema:ZodSchema,source:'body'|'query'='body'){return (req:Request,res:Response,next:NextFunction)=>{const result=schema.safeParse(req[source]);if(!result.success)return res.status(422).json({success:false,message:'Please check the provided information',errors:result.error.issues.map(x=>({path:x.path.join('.'),message:x.message}))});(req as any)[source]=result.data;next();};}
