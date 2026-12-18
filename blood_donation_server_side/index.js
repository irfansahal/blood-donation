import "dotenv/config"
import express from "express";
import { MongoClient, ObjectId } from "mongodb"
import cors from "cors"


const app = express();

app.use(express.json())
app.use(cors())


const client = new MongoClient("mongodb+srv://blood-donation:Taqi123@cluster0.nphrpiz.mongodb.net/")

export async function connectToMongoDB(){
    try{
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
    }catch(error){
        console.dir(err);
    }
}

const connectedClient = await connectToMongoDB()

const bloodDonationDB = await connectedClient.db("blood-donation")

const userCollections = await bloodDonationDB.collection("user")

app.get("/", (req , res)=>{
     res.send("the server is runnign or port 5000")
})

//  users collection ==================================================

app.get("/users", async (req , res)=>{
     const users = await userCollections.find({}).toArray();
     res.send({message : users})
})

app.patch("/update-user/:userId", async(req , res)=>{
     const { userId } = req.params
     
    const updateDoc = req.body;
    
    const query = {
        _id : new ObjectId(userId)
    }
   
   const updateResult = await userCollections.updateOne(
    query,
    { $set : updateDoc }
   );

    res.status(201).send(updateResult)
})

app.listen(5000, ()=> {
    console.log("The Server Is Running On Port 5000")
})


// Taqi123

// blood-donation

