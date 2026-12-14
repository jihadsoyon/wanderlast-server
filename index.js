
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { MongoClient } = require('mongodb');

const app = express()
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);



app.get('/', (req, res) => {
    res.send("Server is ruuning fine!")

})


const run = async () => {
    try {
        await client.connect();
        await client.db('admin').command({ ping: 1 });
        console.log('You successfully connected to MongoDB!');




    } catch (err) {
        console.dir(err);
    }
};

run();

app.listen(port, () => {
    console.log(`Server running on ${port}`);
})
