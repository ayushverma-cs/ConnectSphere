import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({path:path.resolve(__dirname,'../../.env')});
import bcrypt from 'bcryptjs';
import {connectDB,User,UserProfile,Contact,Conversation} from './index';
async function seed(){
 await connectDB(); const passwordHash=await bcrypt.hash('ConnectSphere!2026',12); const users=[] as any[];
 for(const item of [{name:'Taylor Morgan',username:'taylor',email:'taylor@example.test'},{name:'Jordan Lee',username:'jordan',email:'jordan@example.test'}]){let user=await User.findOne({email:item.email}); if(!user)user=await User.create({...item,passwordHash}); users.push(user); await UserProfile.updateOne({userId:user._id},{$setOnInsert:{bio:'Here to connect.',avatarUrl:''}},{upsert:true});}
 for(const [a,b] of [[users[0]._id,users[1]._id],[users[1]._id,users[0]._id]])await Contact.updateOne({userId:a,contactUserId:b},{$setOnInsert:{}},{upsert:true});
 const ids=users.map(x=>x._id.toString()).sort(); await Conversation.updateOne({participantKey:ids.join(':')},{$setOnInsert:{participants:users.map(x=>x._id),type:'private',lastMessageAt:new Date()}},{upsert:true});
 console.info('Seed ready. Both development accounts use ConnectSphere!2026'); process.exit(0);
}
seed().catch(error=>{console.error(error);process.exit(1);});
