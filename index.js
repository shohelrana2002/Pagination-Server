const express = require("express");
const cors = require("cors");
require("dotenv").config();
const app = express();
const port = process.env.PORT || 3000;

// middleware
app.use(
  cors({
    origin: ["http://localhost:5173"],
    credentials: true,
  })
);
app.use(express.json());

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.6zoig.mongodb.net/?appName=Cluster0`;
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const productCollection = client
      .db("productsCollection")
      .collection("products");

    app.get("/products", async (req, res) => {
      const page = parseInt(req.query.page) || 1;
      const size = parseInt(req.query.size) || 10;
      const skip = (page - 1) * size;

      const result = await productCollection
        .find({})
        .skip(skip)
        .limit(size)
        .toArray();

      res.send(result);
    });
    // pagination count
    app.get("/products/count", async (req, res) => {
      const count = await productCollection.countDocuments();
      res.send({ count });
    });
    // productId
    app.post("/productByIds", async (req, res) => {
      const ids = req.body;
      const idsWihObjectId = ids.map((id) => new ObjectId(id));
      console.log(idsWihObjectId);
      const query = {
        _id: {
          $in: idsWihObjectId,
        },
      };
      const result = await productCollection.find(query).toArray();
      res.send(result);
    });
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Server is Running !!!");
});

app.listen(port, () => {
  console.log(` server is running on port: ${port}`);
});
