import express from "express";
import { MongoClient } from "mongodb"

const app = express();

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

const DamyCollection = await bloodDonationDB.collection("damy")

app.get("/", (req , res)=>{
     res.send("the server is runnign or port 5000")
})

app.get("/damy", (req , res)=>{
    
})

app.listen(5000, ()=> {
    console.log("The Server Is Running On Port 5000")
})


// Taqi123

// blood-donation

