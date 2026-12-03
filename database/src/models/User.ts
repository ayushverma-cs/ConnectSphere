import { Schema, model, models, Types } from 'mongoose';
const schema = new Schema({ name:{type:String,required:true,trim:true,minlength:2,maxlength:80}, username:{type:String,required:true,trim:true,lowercase:true,minlength:3,maxlength:24,match:/^[a-z0-9_]+$/}, email:{type:String,required:true,trim:true,lowercase:true,maxlength:254}, passwordHash:{type:String,required:true,select:false}, isOnline:{type:Boolean,default:false}, lastSeen:{type:Date,default:Date.now}, isVerified:{type:Boolean,default:false} }, {timestamps:true});
schema.index({email:1},{unique:true}); schema.index({username:1},{unique:true}); schema.index({name:'text',username:'text'});
export default models.User || model('User',schema);
export type UserDocument = { _id:Types.ObjectId; name:string; username:string; email:string; passwordHash:string; isOnline:boolean; lastSeen:Date; isVerified:boolean };
