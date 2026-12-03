import {createContext,useCallback,useContext,useEffect,useState,ReactNode} from 'react';
import {api} from '../lib/api';import {disconnectSocket} from '../lib/socket';
export interface User {id:string;name:string;username:string;email:string;avatarUrl:string;bio:string;isOnline:boolean;lastSeen:string;}
interface AuthValue {user:User|null;loading:boolean;login:(identity:string,password:string)=>Promise<void>;register:(input:{name:string;username:string;email:string;password:string})=>Promise<void>;logout:()=>Promise<void>;refreshUser:()=>Promise<void>;}
const AuthContext=createContext<AuthValue|null>(null);
export function AuthProvider({children}:{children:ReactNode}){const [user,setUser]=useState<User|null>(null);const [loading,setLoading]=useState(true);
 const refreshUser=useCallback(async()=>{try{const {data}=await api.get('/auth/me');setUser(data.data.user);}catch(error:any){if(error?.response?.status!==401)throw error;const {data}=await api.post('/auth/refresh');setUser(data.data.user);}},[]);
 useEffect(()=>{refreshUser().catch(()=>setUser(null)).finally(()=>setLoading(false));},[refreshUser]);
 const login=async(identity:string,password:string)=>{const {data}=await api.post('/auth/login',{identity,password});setUser(data.data.user);};
 const register=async(input:{name:string;username:string;email:string;password:string})=>{const {data}=await api.post('/auth/register',input);setUser(data.data.user);};
 const logout=async()=>{try{await api.post('/auth/logout');}finally{disconnectSocket();setUser(null);}};
 return <AuthContext.Provider value={{user,loading,login,register,logout,refreshUser}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error('useAuth must be used inside AuthProvider');return value;}
