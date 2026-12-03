import {Request,Response,NextFunction} from 'express';
import jwt from 'jsonwebtoken';
import {config} from '../config';
export function authenticate(req:Request,res:Response,next:NextFunction){
 const token=req.cookies?.cs_access||req.headers.authorization?.replace(/^Bearer\s+/i,'');
 if(!token)return res.status(401).json({success:false,message:'Sign in to continue'});
 try{const payload=jwt.verify(token,config.jwtSecret) as jwt.JwtPayload; if(typeof payload.sub!=='string')throw Error(); req.user={id:payload.sub,username:String(payload.username||''),name:String(payload.name||'')};next();}
 catch{return res.status(401).json({success:false,message:'Your session has expired'});}
}
