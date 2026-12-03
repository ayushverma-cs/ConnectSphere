import { Schema, model, models } from 'mongoose';
const schema = new Schema({conversationId:{type:Schema.Types.ObjectId,ref:'Conversation',required:true},senderId:{type:Schema.Types.ObjectId,ref:'User',required:true},content:{type:String,required:true,trim:true,maxlength:5000},messageType:{type:String,enum:['text'],default:'text'},clientMessageId:{type:String,required:true,maxlength:100},editedAt:Date,deletedAt:Date},{timestamps:true});
schema.index({senderId:1,clientMessageId:1},{unique:true}); schema.index({conversationId:1,createdAt:-1,_id:-1});
export default models.Message || model('Message',schema);
