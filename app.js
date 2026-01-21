const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));

// Logger middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// JSON middleware
app.use(express.json());

// MongoDB connection
const url = 'mongodb://127.0.0.1:27017';
const client = new MongoClient(url);

let productsCollection;

async function connectDB() {
    await client.connect();
    const db = client.db('shop');
    productsCollection = db.collection('products');
    console.log('Connected to MongoDB');
}

connectDB();

// ---------- ROUTES ----------

// Home page
app.get('/', (req, res) => {
    res.send(`
        <h1>Practice Task 9</h1>
        <ul>
            <li><a href="/api/products">All Products</a></li>
            <li><a href="/api/products/1">Product by ID</a></li>
        </ul>
    `);
});

// GET all products
app.get('/api/products', async (req, res) => {
    const { category, minPrice, sort, fields } = req.query;

    // Filter object
    const filter = {};

    if (category) {
        filter.category = category;
    }

    if (minPrice) {
        filter.price = { $gte: Number(minPrice) };
    }

    // Projection object
    let projection = {};

    if (fields) {
        const fieldsArray = fields.split(',');
        fieldsArray.forEach(field => {
            projection[field] = 1;
        });
    }

    // Query
    let query = productsCollection.find(filter);

    // Sorting
    if (sort === 'price') {
        query = query.sort({ price: 1 });
    }

    // Apply projection if fields exist
    if (fields) {
        query = query.project(projection);
    }

    const products = await query.toArray();

    res.json({
        count: products.length,
        products
    });
});



// GET product by ID
app.get('/api/products/:id', async (req, res) => {
    const id = req.params.id;

    // Invalid ObjectId
    if (!ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid product ID' });
    }

    const product = await productsCollection.findOne({ _id: new ObjectId(id) });

    // Not found
    if (!product) {
        return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
});

// POST create product
app.post('/api/products', async (req, res) => {
    const { name, price, category } = req.body;

    console.log('📩 Data received from website:', req.body);

    if (!name || !price || !category) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const newProduct = { name, price, category };

    const result = await productsCollection.insertOne(newProduct);

    console.log('✅ Saved to MongoDB:', newProduct);

    res.status(201).json({
        message: 'Product created',
        productId: result.insertedId
    });
});


// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
