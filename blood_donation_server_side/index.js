import "dotenv/config"
import express from "express";
import { MongoClient, ObjectId } from "mongodb"
import cors from "cors"
import Stripe from "stripe"
import { readFileSync } from "node:fs"
import { GoogleGenAI } from "@google/genai";

const port = process.env.prot || 5000

const app = express();

app.use(express.json())
app.use(cors({
   origin: [
    "http://localhost:3000",
    "http://localhost:5173",
    "https://blood-donation-client-livid-nine.vercel.app"
  ], // Replace with your frontend URL
  credentials: true
}))

const client = new MongoClient(`mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.nphrpiz.mongodb.net/`)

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
const sessionCollections = await bloodDonationDB.collection("session")
const donationRequestCollections = await bloodDonationDB.collection("donationRequest")
const paymentCollections = await bloodDonationDB.collection("payment")

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

app.get("/", (req , res)=>{
     res.send("the server is runnign or port 5000")
})

const ai = new GoogleGenAI({ apiKey : process.env.GEMINI_API_KEY })

// validation =========================================================

const validationToken = async ( req , res, next ) => {
    const authHeader = req.headers.authorization 

    if(!authHeader){
        res.status(404).send({message : "Unauhorized"});
        return
    }

    const token = authHeader.split(" ")[1];

    if(!token){
        res.status(404).send({message : "Unauhorized"});
        return
    }

    const query = { token }

    const session =await sessionCollections.findOne(query)

    if(!session){
        res.status(404).send({message : "Unauhorized"});
        return
    }

    const userId = session.userId;

    const userQuery = { _id : new ObjectId(userId)}

    const user = await userCollections.findOne(userQuery);

    if(!user){
      return res.status(401).send({ message : "Unauthorized" })
    }

    req.user = user;
    next()
}

const verifyDonor = (req , res , next ) => {
   if(req.user.status === "blocked"){
     return res.status(403).send({ message : "Forbidden" })
   }

   next()
}

//  users collection ==================================================

app.get("/users", async (req , res)=>{
    try{
        const query = {}

        // optional status filter: all / active / blocked
        const status = String(req.query.status ?? "").trim().toLowerCase()

        if(status === "blocked"){
            query.status = "blocked"
        }else if(status === "active"){
            // users created before the status field existed count as active
            query.$or = [{ status : "active" }, { status : { $exists : false } }]
        }

        const limit = Math.max(parseInt(req.query.limit) || 5, 1)
        const skip = Math.max(parseInt(req.query.skip) || 0, 0)

        const totalUsers = await userCollections.countDocuments(query)

        const users = await userCollections.find(query)
            .sort({ _id : -1 })
            .skip(skip)
            .limit(limit)
            .toArray()

        res.send({ message : users, totalUsers })
    }catch(error){
        console.error("Failed to load users : " , error)
        res.status(500).send({ message : "Failed to load users" })
    }
})

app.patch("/update-user/:userId", async(req , res)=>{
     const { userId } = req.params

    if(!ObjectId.isValid(userId)){
       return res.status(400).send({ message : "Invalid user id" })
    }

    const { _id, ...updateDoc } = req.body;

    if(Object.keys(updateDoc).length === 0){
       return res.status(400).send({ message : "No fields to update" })
    }

    try{
       const updateResult = await userCollections.updateOne(
          { _id : new ObjectId(userId) },
          { $set : updateDoc }
       );

       if(updateResult.matchedCount === 0){
          return res.status(404).send({ message : "User not found" })
       }

       res.status(200).send({ message : "success", updateResult })
    }catch(error){
       console.error("Failed to update user : " , error)
       res.status(500).send({ message : "Failed to update user" })
    }
})

app.get("/all-doners", async(req , res)=>{
   const query = { role : "donor"}

   if(req.query.bloodGroup){
      query.bloodGroup = req.query.bloodGroup
   }

   if(req.query.district){
      query.district = req.query.district
   }

   if(req.query.upazila){
      query.upazila = req.query.upazila
   }

   try {
      const result = await userCollections.find(
      query
      ).toArray();
      res.status(200).send({message : 'success', result})
   } catch (error) {
      console.error("Failed to fetch data : ", error);
      res.status(500).send({message : "Failed to fetch data"})      
   }

})

// donation_request ==============================================

app.post("/donationRequest",  validationToken , verifyDonor , async (req , res)=>{
   
    const body = req.body;

    const result = await donationRequestCollections.insertOne(body);
    
    res.status(201).send({message : result })
})

app.get("/allDonationRequests", async (req , res)=>{
  try {
     const query = {}

     if(req.query.bloodGroup){
        query.bloodGroup = req.query.bloodGroup
     }

     if(req.query.district){
        query.district = req.query.district
     }

     if(req.query.upazila){
        query.upazila = req.query.upazila
     }

     // optional status filter: all / pending / inprogress / done / canceled
     const statusFilters = new Map([
        ["pending", /^(pending|panding)$/i],
        ["inprogress", /^in\s?progress$/i],
        ["done", /^done$/i],
        ["canceled", /^cancell?ed$/i],
     ])

     const statusFilter = statusFilters.get(
        String(req.query.status ?? "").trim().toLowerCase()
     )

     if(statusFilter){
        query.status = statusFilter
     }

     const totalRequest = await donationRequestCollections.countDocuments(query)

     const limit = parseInt(req.query.limit)
     const skip = Math.max(parseInt(req.query.skip) || 0, 0)

     let cursor = donationRequestCollections.find(query)

     // pagination is only applied when the caller asks for it,
     // so existing callers that expect every request keep working
     if(Number.isInteger(limit) && limit > 0){
        cursor = cursor.sort({ _id : -1 }).skip(skip).limit(limit)
     }

     const result = await cursor.toArray()
     
     res.status(200).send({message : "success" , result , totalRequest })

    } catch (error) {
     console.error("Failed to fetch donation requests : ", error)
     res.status(500).send({ message : "Failed to fetch data"})  
  }
   
})

app.get("/three-latest-request", async(req , res)=>{
 try {
   const latestRequests = await donationRequestCollections.find({})
   .limit(3)
   .sort({ _id : -1 })
   .toArray()
   res.status(200).send({message : "success", latestRequests})

 } catch (error) {
   console.error("Failed to fetch :", error)
   res.status(500).send({message : "Failed to fetch "}) 
}
})

app.get("/three-requiest/:userEmail", async (req , res )=>{
    const { userEmail } = req.params

    try{
        const query = { requesterEmail : userEmail }

        const result = await donationRequestCollections.find(
            query
        )
        .sort({ _id : -1})
        .limit(3)
        .toArray()
        

        res.status(200).send({message : "success" , myRequiest : result })
    }catch(error){
        console.error("Failed to load donation requests : " , error)
        res.status(500).send({ message : "Failed to load donation requests" })
    }
})

app.get("/my-donation-requiest/:userEmail", async (req , res )=>{
    const { userEmail } = req.params

    try{
        const query = { requesterEmail : userEmail }

        // optional status filter: all / pending / inprogress / done / canceled
        const statusFilters = new Map([
            ["pending", /^(pending|panding)$/i],
            ["inprogress", /^in\s?progress$/i],
            ["done", /^done$/i],
            ["canceled", /^cancell?ed$/i],
        ])

        const statusFilter = statusFilters.get(
            String(req.query.status ?? "").trim().toLowerCase()
        )

        if(statusFilter){
            query.status = statusFilter
        }

        const limit = Math.max(parseInt(req.query.limit) || 5, 1)
        const skip = Math.max(parseInt(req.query.skip) || 0, 0)

        const totalRequest = await donationRequestCollections.countDocuments(query)

        const result = await donationRequestCollections.find(
            query
        )
        .sort({ _id : -1})
        .skip(skip)
        .limit(limit)
        .toArray()

        res.status(200).send({message : "success" , myRequiest : result , totalRequest })
    }catch(error){
        console.error("Failed to load donation requests : " , error)
        res.status(500).send({ message : "Failed to load donation requests" })
    }
})

app.get("/donationRequestDetails/:requestId", async (req , res)=>{
   const { requestId } = req.params

   if(!ObjectId.isValid(requestId)){
      return res.status(400).send({ message : "Invalid request id" })
   }

   try{
      const result = await donationRequestCollections.findOne({_id : new ObjectId(requestId)});

      if(!result){
         return res.status(404).send({ message : "Donation request not found" })
      }

      res.status(200).send(result)
   }catch(error){
      console.error("Failed to load donation request : " , error)
      res.status(500).send({ message : "Failed to load donation request" })
   }
})

app.patch("/providingBlood/:requesDonationId",  async (req , res) => {
   
   const { requesDonationId } = req.params;
   
   if(!ObjectId.isValid(requesDonationId)){
      return res.status(400).send({ message : "Invalid request id" })
   }

   const { _id, ...updateDoc } = req.body
   const { donorEmail } = req.body

   if(!donorEmail){
      return res.status(400).send({ message : "donorEmail is required" })
   }

   if(Object.keys(updateDoc).length === 0){
      return res.status(400).send({ message : "No fields to update" })
   }

   const query = { _id : new ObjectId(requesDonationId)}

   try {
      const request = await donationRequestCollections.findOne(query)

      if(!request){
         return res.status(404).send({ message : "Donation request not found" })
      }

      // 1. has the current user already applied for this request?
      if(request.donorEmail === donorEmail){
         return res.status(400).send({ message : "You already applied for this donation request" })
      }

      // 2. is the donation still pending?
      const status = String(request.status ?? "").trim().toLowerCase()
      const isPending = status === "pending" || status === "panding"

      if(!isPending){
         return res.status(400).send({ message : "The donation is not pending, this request can not be applied" })
      }

      const updateResult = await donationRequestCollections.updateOne(
         query,
         { $set : updateDoc}
      )
      
      res.status(200).send({message : "success" , updateResult})
    
   } catch (error) {
      console.error("Failed to update donation request : ",error)
      res.status(500).send({ message : "Failed to update donation request"})
   }

})

app.patch("/updateRequestDonation/:requestId", async (req , res)=>{
     const { requestId } = req.params

     if(!ObjectId.isValid(requestId)){
        return res.status(400).send({ message : "Invalid request id" })
     }

     const { _id, ...updateDoc } = req.body;
     const { donorEmail } = req.body;

     if(Object.keys(updateDoc).length === 0){
        return res.status(400).send({ message : "No fields to update" })
     }

     const query = { _id : new ObjectId(requestId) }

     // a status only update is how a request moves to done / canceled,
     // so it stays allowed even when the request is not pending anymore
     const isStatusOnlyUpdate = Object.keys(updateDoc).length === 1 && "status" in updateDoc

     try{
        if(!isStatusOnlyUpdate){
           const request = await donationRequestCollections.findOne(query)

           if(!request){
              return res.status(404).send({ message : "Donation request not found" })
           }

           // 1. only a pending request can be donated to or updated
           const status = String(request.status ?? "").trim().toLowerCase()
           const isPending = status === "pending" || status === "panding"

           if(!isPending){
              return res.status(400).send({ message : "Only pending donation requests can be donated or updated" })
           }

           // 2. the requester can not donate on their own request
           if(donorEmail){
              const requesterEmail = String(request.requesterEmail ?? "").trim().toLowerCase()
              const applyingEmail = String(donorEmail).trim().toLowerCase()

              if(requesterEmail && requesterEmail === applyingEmail){
                 return res.status(400).send({ message : "You can not donate to your own donation request" })
              }
           }
        }

        const updateResult = await donationRequestCollections.updateOne(
           query,
           { $set : updateDoc }
        );

        if(updateResult.matchedCount === 0){
           return res.status(404).send({ message : "Donation request not found" })
        }

        res.status(200).send({ message : "success", updateResult })
     }catch(error){
        console.error("Failed to update donation request : " , error)
        res.status(500).send({ message : "Failed to update donation request" })
     }
})

app.delete("/deleteRequest/:requestId", async (req , res)=>{
     const { requestId } = req.params;
     
     if(!ObjectId.isValid(requestId)){
        return res.status(400).send({message : "Invalid request id"})
     }

     try{
        const deleteResult = await donationRequestCollections.deleteOne(
           { _id : new ObjectId(requestId) }
        );

        if(deleteResult.deletedCount === 0){
           return res.status(404).send({ message : "Donation request not found" })
        }

        res.status(200).send({message : "you delete the request successfully"})
     }catch(error){
        console.error("Failed to delete donation request : " , error)
        res.status(500).send({ message : "Failed to delete donation request" })
     }
})

// payment ==========================================================

app.post("/payments/checkout-verify", async (req , res)=>{
   const { session_id } = req.body;

   if(!session_id){
      return res.status(400).send({ message : "session_id is required" })
   }

   try{
      const { 
         status,
         payment_intent,
         payment_status,
         metadata,
         customer_email,
         amount_total,
      } = await stripe.checkout.sessions.retrieve(session_id)

      if(status !== "complete" || payment_status !== "paid"){
         return res.status(400).send({ message : "payment is not completed" })
      }

      const existingPyment = await paymentCollections.findOne({ session_id });

      if(existingPyment){
         return res.send({ status : false , message : 'you already contributed'})
      }

      const payment = {
            session_id,
            status,
            amount_total : amount_total / 100,
            customer_email,
            payment_intent,
            payment_date : new Date(),
            payment_status,
            userId : metadata?.userId,
            userName : metadata?.userName,
            userRole : metadata?.userRole
      }
     
      const newPaymentResult = await paymentCollections.insertOne(payment)

      res.status(201).send({message : "thank you, we got your payment", newPaymentResult})
   }catch(error){
      console.error("Failed to verify payment : ", error)
      res.status(500).send({ message : "Failed to verify payment"})
   }
});

app.get("/payments", async (req , res)=>{
   try {
       const result = await paymentCollections.find({}).toArray();
       res.status(200).send({ message : "success", result})
      
    } catch (error) {
       console.error("Failed to load donation requests : ", error) 
       res.status(500).send({ message : "Failed to load donation requests"})
      }
})

// overvew for admin =================================================

app.get("/admin-overview", async (req , res)=>{
  
    try{
      const totalUsers = await userCollections.countDocuments()
      const totalDonationRequests = await donationRequestCollections.countDocuments()
      const totalPayments = await paymentCollections.countDocuments()

      const amountResult = await paymentCollections.aggregate([
         { $group : { _id : null , totalAmount : { $sum : "$amount_total" } } }
      ]).toArray()

      const totalFunding = amountResult[0]?.totalAmount ?? 0

      res.status(200).send({
         message : "success",
         totalUsers,
         totalDonationRequests,
         totalPayments,
         totalFunding
      })
   }catch(error){
      console.error("Failed to load admin overview : ", error)
      res.status(500).send({ message : "Failed to load admin overview"})
   }
})

//  AI chetbot ========================================================

const faqData = JSON.parse(
   readFileSync(new URL("./blood_donation_faq.json", import.meta.url), "utf8")
)

const faqKnowledge = faqData.faqs
   .map((faq) => `Q: ${faq.question}\nA: ${faq.answer}`)
   .join("\n\n")

const chatSystemInstruction = `You are the chatbot of a blood donation website.
Answer the user's question from the FAQ knowledge base below whenever it matches or closely relates to one of the FAQ questions. When you answer from the FAQ, use the FAQ answer as the source of truth and you may rephrase it slightly for the conversation.
If the question does not match any FAQ, answer it with your general knowledge about blood donation in a short and friendly way.

About this website:
- Visitors can search for donors by blood group and location (Search Donors page) and contact them.
- Anyone can create a blood donation request, and donors can accept a request.
- There is a funding section where users can donate money to support the cause.
- Registered users get a dashboard to manage their donation requests and profile.

FAQ knowledge base:
${faqKnowledge}

Disclaimer: ${faqData.disclaimer}`

app.get("/chet-boat", async (req , res)=>{
   
   const interaction = await ai.interactions.create({
      model : process.env.GEMINI_AI_MODEL,
      input : "Explain in one line: How tomato become red",
   });
      
   console.log(interaction.output_text);
    
   res.send({
     message: interaction.output_text
   })
})

app.post("/chat", async (req , res)=>{
   const { text } = req.body

   if(!text || !text.trim()){
      return res.status(400).send({ message : "text is required" })
   }

   try {
      const interaction = await ai.interactions.create({
         model : process.env.GEMINI_AI_MODEL,
         system_instruction : chatSystemInstruction,
         input : text.trim(),
      });
      console.log(interaction.output_text);
      res.status(200).send({ message : interaction.output_text })
   } catch (error) {
      console.error("Failed to get chat response : ", error)
      res.status(500).send({ message : "Failed to get chat response" })
   }
})

app.get("/stream", async(req , res)=>{
   const streams = await ai.interactions.create({
      model : process.env.GEMINI_AI_MODEL,
      input : "Explain in one line: How tomato become red",
      stream : true
   });

   for await ( const event of streams ){
      // res.send({
      //    message : event
      // })
      console.log(event);
      
   }
})

// starting server ==================================================
app.listen(port, ()=> {
    console.log("The Server Is Running On Port 5000")
})


export default app 

// Taqi123

// blood-donation

