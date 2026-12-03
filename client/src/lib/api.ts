import axios from 'axios';
export const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:5000/api/v1',withCredentials:true,headers:{'Content-Type':'application/json'}});
let refreshing:Promise<unknown>|null=null;
api.interceptors.response.use(response=>response,async error=>{const original=error.config;if(error.response?.status===401&&original&&!original._retried&&!String(original.url).includes('/auth/')){original._retried=true;refreshing??=api.post('/auth/refresh').finally(()=>{refreshing=null;});try{await refreshing;return api(original);}catch{return Promise.reject(error);}}return Promise.reject(error);});
export const messageOf=(error:unknown)=>{if(axios.isAxiosError(error))return error.response?.data?.message||'Could not reach ConnectSphere. Check your connection and try again.';return 'Something went wrong. Please try again.';};
