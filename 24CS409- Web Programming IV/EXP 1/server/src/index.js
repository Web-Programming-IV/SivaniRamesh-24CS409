import cors from 'cors';
import express from 'express';
const app = express();
app.use(cors()); app.use(express.json());
app.get('/api/health', (_req,res) => res.json({status:'ok',project:'ReWear',stack:['MongoDB','Express','React','Node.js']}));
app.listen(5000,()=>console.log('Experiment 1 API: http://localhost:5000'));
