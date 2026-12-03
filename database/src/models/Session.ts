import {Schema,model,models} from 'mongoose';
const schema=new Schema({userId:{type:Schema.Types.ObjectId,ref:'User',required:true,index:true},tokenHash:{type:String,required:true,unique:true},expiresAt:{type:Date,required:true},revokedAt:Date},{timestamps:true});
schema.index({expiresAt:1},{expireAfterSeconds:0});
export default models.Session||model('Session',schema);
