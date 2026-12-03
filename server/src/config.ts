import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({path:path.resolve(__dirname,'../../.env')});
export const config={port:Number(process.env.PORT||5000),clientUrl:process.env.CLIENT_URL||'http://localhost:5173',jwtSecret:process.env.JWT_ACCESS_SECRET||'dev-only-change-this-secret-before-deploying',accessTtl:process.env.JWT_ACCESS_TTL||'15m',refreshDays:Number(process.env.REFRESH_TOKEN_DAYS||30),secureCookie:process.env.COOKIE_SECURE==='true',sameSite:(process.env.COOKIE_SAME_SITE||'lax') as 'lax'|'strict'|'none'};
if(process.env.NODE_ENV==='production'&&config.jwtSecret==='dev-only-change-this-secret-before-deploying')throw new Error('Set JWT_ACCESS_SECRET in production');
