import {Response} from 'express';
export function ok<T>(res:Response,data:T,message='OK',status=200){return res.status(status).json({success:true,message,data});}
export function fail(res:Response,message:string,status=400,errors:unknown[]=[]){return res.status(status).json({success:false,message,errors});}
export function asyncRoute(fn:(req:any,res:Response,next:any)=>Promise<unknown>){return (req:any,res:Response,next:any)=>Promise.resolve(fn(req,res,next)).catch(next);}
