import 'dotenv/config';
import http from 'node:http';
import {Server} from 'socket.io';
import {connectDB} from '@connectsphere/database';
import app from './app';
import {configureSockets} from './socket';
import {config} from './config';
async function start(){await connectDB();const server=http.createServer(app);const io=new Server(server,{cors:{origin:config.clientUrl,credentials:true},maxHttpBufferSize:1e6});configureSockets(io);server.listen(config.port,()=>console.info(`ConnectSphere API listening on http://localhost:${config.port}`));}
start().catch(error=>{console.error('Server startup failed',error);process.exit(1);});
