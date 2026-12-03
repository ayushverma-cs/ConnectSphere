import { Schema, model, models } from 'mongoose';
const schema = new Schema({userId:{type:Schema.Types.ObjectId,ref:'User',required:true,unique:true},avatarUrl:{type:String,maxlength:500,default:''},bio:{type:String,maxlength:280,default:''}},{timestamps:true});
export default models.UserProfile || model('UserProfile',schema);
