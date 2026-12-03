import {Router} from 'express';
import {z} from 'zod';
import {User} from '@connectsphere/database';
import {authenticate} from '../middleware/auth';
import {validate} from '../middleware/validate';
import {asyncRoute,fail,ok} from '../utils/http';
import {config} from '../config';
import {issueSession,login,publicUser,register,revokeRefresh,rotateSession} from '../services/auth.service';
const router=Router();
const options={httpOnly:true,secure:config.secureCookie,sameSite:config.sameSite as any,path:'/'};
const signup=z.object({name:z.string().trim().min(2).max(80),username:z.string().trim().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/),email:z.string().email().max(254),password:z.string().min(8).max(128)});
const signin=z.object({identity:z.string().trim().min(1).max(254),password:z.string().min(1).max(128)});
router.post('/register',validate(signup),asyncRoute(async(req,res)=>{
 const input=req.body; const exists=await User.findOne({$or:[{email:input.email.toLowerCase()},{username:input.username.toLowerCase()}]}).lean();if(exists)return fail(res,'That email or username is already in use',409);
 try{const user=await register(input);const tokens=await issueSession(user);res.cookie('cs_access',tokens.access,{...options,maxAge:15*60*1000});res.cookie('cs_refresh',tokens.refresh,{...options,maxAge:config.refreshDays*86400000});return ok(res,{user:await publicUser(user,true)},'Account created',201);}catch(error:any){if(error.code===11000)return fail(res,'That email or username is already in use',409);throw error;}
}));
router.post('/login',validate(signin),asyncRoute(async(req,res)=>{const user=await login(req.body.identity,req.body.password);if(!user)return fail(res,'Email/username or password is incorrect',401);const tokens=await issueSession(user);res.cookie('cs_access',tokens.access,{...options,maxAge:15*60*1000});res.cookie('cs_refresh',tokens.refresh,{...options,maxAge:config.refreshDays*86400000});return ok(res,{user:await publicUser(user,true)},'Welcome back');}));
router.post('/refresh',asyncRoute(async(req,res)=>{const rotated=await rotateSession(req.cookies?.cs_refresh||'');if(!rotated){res.clearCookie('cs_access',options);res.clearCookie('cs_refresh',options);return fail(res,'Session expired. Please sign in again.',401);}res.cookie('cs_access',rotated.access,{...options,maxAge:15*60*1000});res.cookie('cs_refresh',rotated.refresh,{...options,maxAge:config.refreshDays*86400000});return ok(res,{user:await publicUser(rotated.user,true)},'Session refreshed');}));
router.post('/logout',asyncRoute(async(req,res)=>{await revokeRefresh(req.cookies?.cs_refresh);res.clearCookie('cs_access',options);res.clearCookie('cs_refresh',options);return ok(res,{},'Signed out');}));
router.get('/me',authenticate,asyncRoute(async(req,res)=>{const user=await User.findById(req.user!.id);if(!user)return fail(res,'Account not found',404);return ok(res,{user:await publicUser(user,true)});}));
export default router;
