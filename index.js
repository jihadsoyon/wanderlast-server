
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { MongoClient, ObjectId } = require('mongodb');
const { createRemoteJWKSet, jwtVerify } = require('jose-cjs');

const app = express()
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);



app.get('/', (req, res) => {
    res.send("Server is ruuning fine!")

})

const JWKS = createRemoteJWKSet(
    new URL('http://localhost:3000/api/auth/jwks')
)

const verifyToken = async (req, res, next) => {
    const authHeader = req?.headers.authorization
    if (!authHeader) {
        res.status(401).json({ message: "Unauthorized" })
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
        res.status(401).json({ message: "Unauthorized" })
    }

    try {
        const { payload } = await jwtVerify(token, JWKS);
        console.log(payload);
        next()
    } catch (error) {
        return res.status(403).json({ message: "Forbidden" })
    }






}


const run = async () => {
    try {
        await client.connect();
        const db = client.db('wanderlast');
        const destinationCollection = db.collection('destinations');
        const bookingCollection = db.collection('bookings')

        app.post('/destinations', async (req, res) => {
            const destinationData = req.body;
            console.log(destinationData);
            const result = await destinationCollection.insertOne(destinationData);
            res.json(result);
        })

        app.get('/destinations', async (req, res) => {

            const result = await destinationCollection.find().toArray();
            res.send(result)
        })

        app.get('/destinations/:id', verifyToken, async (req, res) => {
            const { id } = req.params;

            if (!ObjectId.isValid(id)) {
                return res.status(400).send({ message: "Invalid ID format" });
            }

            const result = await destinationCollection.findOne({ _id: new ObjectId(id) });
            res.send(result);
        });

        app.patch('/destinations/:id', async (req, res) => {
            const { id } = req.params;
            if (!ObjectId.isValid(id)) {
                return res.status(400).send({ message: 'Invalid ID format' });
            }
            const { _id, ...updatedData } = req.body;
            const result = await destinationCollection.updateOne(
                { _id: new ObjectId(id) },
                { $set: updatedData }
            );
            res.send(result);
        });

        app.delete('/destinations/:id', async (req, res) => {
            const { id } = req.params;
            if (!ObjectId.isValid(id)) {
                return res.status(400).send({ message: 'Invalid ID format' });
            }
            const result = await destinationCollection.deleteOne({ _id: new ObjectId(id) });
            res.send(result);
        })

        app.post('/bookings', verifyToken, async (req, res) => {
            const bookingData = req.body;
            const result = await bookingCollection.insertOne(bookingData)
            res.send(result);
        })

        app.get('/bookings/:userID', verifyToken, async (req, res) => {
            const { userID } = req.params;
            const result = await bookingCollection.find({ userID: userID }).toArray();
            res.send(result);

        })

        app.delete('/bookings/:bookingID', verifyToken, async (req, res) => {
            const { bookingID } = req.params;
            if (!ObjectId.isValid(bookingID)) {
                return res.status(400).send({ message: 'Invalid ID format' });
            }
            const result = await bookingCollection.deleteOne({ _id: new ObjectId(bookingID) })
            res.send(result);
        })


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
