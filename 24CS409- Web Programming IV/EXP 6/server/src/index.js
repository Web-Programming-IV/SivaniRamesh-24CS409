import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const categories = ['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories'];
const conditions = ['Like new', 'Very good', 'Good', 'Fair'];
const itemSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, minlength: [3, 'Title must have at least 3 characters'], maxlength: 80 },
  category: { type: String, required: true, enum: categories },
  size: { type: String, required: true, trim: true, maxlength: 20 },
  condition: { type: String, required: true, enum: conditions },
  price: { type: Number, required: true, min: [1, 'Price must be greater than zero'], max: 99999 },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  imageUrl: { type: String, trim: true, maxlength: 2048, default: '' },
}, { timestamps: true });
const Item = mongoose.model('RewearItem', itemSchema);
let memoryMode = false;
let memoryItems = [];
const memoryItem = input => {
  const document = new Item(input);
  return { ...document.toObject(), createdAt: new Date(), updatedAt: new Date() };
};

app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: memoryMode ? 'memory fallback' : 'connected' }));
app.get('/api/items', async (_req, res, next) => {
  try { res.json(memoryMode ? memoryItems : await Item.find().sort({ createdAt: -1 })); } catch (error) { next(error); }
});
app.get('/api/items/:id', async (req, res, next) => {
  try {
    if (!memoryMode && !mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid listing id.' });
    const item = memoryMode ? memoryItems.find(entry => String(entry._id) === req.params.id) : await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Listing not found.' });
    res.json(item);
  } catch (error) { next(error); }
});
app.post('/api/items', async (req, res, next) => {
  try {
    if (memoryMode) {
      const document = new Item(req.body); await document.validate();
      const item = memoryItem(req.body); memoryItems.unshift(item); return res.status(201).json(item);
    }
    res.status(201).json(await Item.create(req.body));
  } catch (error) { next(error); }
});
app.put('/api/items/:id', async (req, res, next) => {
  try {
    if (!memoryMode && !mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid listing id.' });
    if (memoryMode) {
      const index = memoryItems.findIndex(entry => String(entry._id) === req.params.id);
      if (index < 0) return res.status(404).json({ message: 'Listing not found.' });
      const document = new Item({ ...memoryItems[index], ...req.body }); await document.validate();
      memoryItems[index] = { ...memoryItems[index], ...req.body, updatedAt: new Date() };
      return res.json(memoryItems[index]);
    }
    const item = await Item.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Listing not found.' });
    res.json(item);
  } catch (error) { next(error); }
});
app.delete('/api/items/:id', async (req, res, next) => {
  try {
    if (!memoryMode && !mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid listing id.' });
    if (memoryMode) {
      const index = memoryItems.findIndex(entry => String(entry._id) === req.params.id);
      if (index < 0) return res.status(404).json({ message: 'Listing not found.' });
      const [item] = memoryItems.splice(index, 1);
      return res.json({ message: 'Listing removed.', id: item._id });
    }
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Listing not found.' });
    res.json({ message: 'Listing removed.', id: item._id });
  } catch (error) { next(error); }
});
app.use((error, _req, res, _next) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.name === 'ValidationError' ? 'Please check the listing details.' : 'Invalid listing data.', errors: Object.values(error.errors || {}).map(entry => ({ field: entry.path, message: entry.message })) });
  }
  console.error(error);
  res.status(500).json({ message: 'Unexpected server error.' });
});

const starterItems = [
  { title: 'The everyday linen shirt', category: 'Tops', size: 'M', condition: 'Very good', price: 28, description: 'Breathable natural linen in a relaxed fit. Ready for a second summer.', imageUrl: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85' },
  { title: 'Vintage denim, straight leg', category: 'Bottoms', size: '28', condition: 'Good', price: 34, description: 'Soft, broken-in denim with years of life left in it.', imageUrl: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=85' },
  { title: 'A little more layer', category: 'Outerwear', size: 'S', condition: 'Like new', price: 62, description: 'A timeless jacket for all the in-between days.', imageUrl: 'https://images.unsplash.com/photo-1548126032-079a0fb0099d?auto=format&fit=crop&w=900&q=85' },
  { title: 'Weekend canvas tote', category: 'Accessories', size: 'One size', condition: 'Very good', price: 18, description: 'Room for the market, a book, and the things you find along the way.', imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85' },
];

const port = Number(process.env.PORT) || 5000;
try {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rewear_exp06', { serverSelectionTimeoutMS: 3000 });
  if (await Item.estimatedDocumentCount() === 0) await Item.insertMany(starterItems);
} catch (error) {
  memoryMode = true;
  memoryItems = starterItems.map(memoryItem);
  console.warn(`MongoDB unavailable (${error.message}); running with temporary in-memory listings.`);
}
app.listen(port, () => console.log(`ReWear API listening on http://localhost:${port}`));
