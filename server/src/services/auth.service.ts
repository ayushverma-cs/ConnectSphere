import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {User,UserProfile,Session} from '@connectsphere/database';
import {config} from '../config';
import {Types} from 'mongoose';
const hashToken=(token:string)=>crypto.createHash('sha256').update(token).digest('hex');
export async function publicUser(user:any,includeEmail=false){const profile:any=await UserProfile.findOne({userId:user._id}).lean();return {id:user._id.toString(),name:user.name,username:user.username,...(includeEmail?{email:user.email}:{}),avatarUrl:profile?.avatarUrl||'',bio:profile?.bio||'',isOnline:user.isOnline,lastSeen:user.lastSeen};}
function accessToken(user:any){return jwt.sign({username:user.username,name:user.name},config.jwtSecret,{subject:user._id.toString(),expiresIn:config.accessTtl as jwt.SignOptions['expiresIn']});}
export async function issueSession(user:any){const refresh=crypto.randomBytes(48).toString('base64url');await Session.create({userId:user._id,tokenHash:hashToken(refresh),expiresAt:new Date(Date.now()+config.refreshDays*86400000)});return {access:accessToken(user),refresh};}
export async function rotateSession(refresh:string){const old=await Session.findOne({tokenHash:hashToken(refresh),revokedAt:null,expiresAt:{$gt:new Date()}});if(!old)return null;const user=await User.findById(old.userId);if(!user){old.revokedAt=new Date();await old.save();return null;}old.revokedAt=new Date();await old.save();const tokens=await issueSession(user);return {...tokens,user};}
export async function register(input:{name:string;username:string;email:string;password:string}){
 const passwordHash=await bcrypt.hash(input.password,12);const user=await User.create({name:input.name.trim(),username:input.username.toLowerCase(),email:input.email.toLowerCase(),passwordHash});await UserProfile.create({userId:user._id});return user;
}
export async function login(identity:string,password:string){const key=identity.toLowerCase();const user=await User.findOne({$or:[{email:key},{username:key}]}).select('+passwordHash');if(!user||!(await bcrypt.compare(password,user.passwordHash)))return null;return user;}
export async function revokeRefresh(refresh?:string){if(refresh)await Session.updateOne({tokenHash:hashToken(refresh),revokedAt:null},{$set:{revokedAt:new Date()}});}
export function objectId(value:string){return Types.ObjectId.isValid(value)?new Types.ObjectId(value):null;}
