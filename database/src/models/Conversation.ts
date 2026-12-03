import { Schema, model, models } from 'mongoose';
const schema = new Schema({type:{type:String,enum:['private','group'],default:'private'},participants:[{type:Schema.Types.ObjectId,ref:'User',required:true}],participantKey:{type:String,default:undefined},groupName:{type:String,trim:true,maxlength:80},groupAvatar:String,lastMessage:{type:Schema.Types.ObjectId,ref:'Message',default:null},lastMessageAt:{type:Date,default:Date.now}},{timestamps:true});
schema.index({participants:1}); schema.index({lastMessageAt:-1}); schema.index({participantKey:1},{unique:true,sparse:true});
export default models.Conversation || model('Conversation',schema);
