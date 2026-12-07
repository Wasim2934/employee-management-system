import mongoose from 'mongoose'
export default mongoose.model('Department', new mongoose.Schema({ name: { type: String, required: true, trim: true, unique: true }, description: { type: String, trim: true, default: '' } }, { timestamps: true }))
