import cors from 'cors';import dotenv from 'dotenv';import express from 'express';import mongoose from 'mongoose';dotenv.config();
const app=express();app.use(cors());app.use(express.json());
const schema=new mongoose.Schema({title:{type:String,required:true,trim:true},category:{type:String,required:true},size:{type:String,required:true},condition:{type:String,default:'Good'},imageUrl:{type:String,default:''}},{timestamps:true});const Item=mongoose.model('Item',schema);
app.get('/api/items',async(_req,res,next)=>{try{res.json(await Item.find().sort({createdAt:-1}));}catch(e){next(e);}});
app.post('/api/items',async(req,res,next)=>{try{res.status(201).json(await Item.create(req.body));}catch(e){next(e);}});
app.patch('/api/items/:id',async(req,res,next)=>{try{const x=await Item.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true});if(!x)return res.status(404).json({message:'Listing not found'});res.json(x);}catch(e){next(e);}});
app.delete('/api/items/:id',async(req,res,next)=>{try{const x=await Item.findByIdAndDelete(req.params.id);if(!x)return res.status(404).json({message:'Listing not found'});res.status(204).end();}catch(e){next(e);}});
app.use((e,_req,res,_next)=>res.status(e.name==='ValidationError'?400:500).json({message:e.message||'Server error'}));const port=process.env.PORT||5000;
mongoose.connect(process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/rewear_experiments').then(()=>app.listen(port,()=>console.log(`Experiment 2 API on ${port}`))).catch(e=>{console.error('MongoDB connection failed:',e.message);process.exit(1);});
