import { Schema, model, models } from 'mongoose';
const schema = new Schema({messageId:{type:Schema.Types.ObjectId,ref:'Message',required:true},userId:{type:Schema.Types.ObjectId,ref:'User',required:true},deliveredAt:Date,readAt:Date},{timestamps:true});
schema.index({messageId:1,userId:1},{unique:true}); schema.index({userId:1,readAt:1});
export default models.MessageReceipt || model('MessageReceipt',schema);
