import {io,Socket} from 'socket.io-client';
let socket:Socket|null=null;
export function connectSocket(){if(!socket){const base=import.meta.env.VITE_SOCKET_URL||'http://localhost:5000';socket=io(base,{withCredentials:true,autoConnect:false,reconnection:true,reconnectionAttempts:Infinity});}if(!socket.connected)socket.connect();return socket;}
export function getSocket(){return socket;}
export function disconnectSocket(){socket?.disconnect();socket=null;}
