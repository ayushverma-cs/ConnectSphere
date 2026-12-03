import { Schema, model, models } from 'mongoose';
const schema = new Schema({userId:{type:Schema.Types.ObjectId,ref:'User',required:true},contactUserId:{type:Schema.Types.ObjectId,ref:'User',required:true}},{timestamps:{createdAt:true,updatedAt:false}});
schema.index({userId:1,contactUserId:1},{unique:true});
schema.pre('validate',function(){if(this.userId.equals(this.contactUserId))this.invalidate('contactUserId','You cannot add yourself as a contact');});
export default models.Contact || model('Contact',schema);
