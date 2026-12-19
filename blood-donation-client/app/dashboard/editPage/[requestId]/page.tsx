import { notFound } from "next/navigation"
import { DonationRequest } from "../../requestDetails/[requestId]/page"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"


const EditPage = async ({params} :  PageProps<"/dashboard/requestDetails/[requestId]">) => {

     const { requestId } = await params 
  
      const response = await fetch(
         `${API_URL}/donationRequestDetails/${encodeURIComponent(requestId)}`,
         { cache: "no-store" }
       ).catch(() => null)
     
       if (!response) {
         return (
           <p className="mx-auto w-full max-w-3xl text-sm text-destructive">
             Could not load the donation request. Please make sure the server is
             running on port 5000.
           </p>
         )
       }
     
       if (response.status === 404) {
         notFound()
       }
     
       if (!response.ok) {
         return (
           <p className="mx-auto w-full max-w-3xl text-sm text-destructive">
             Failed to load the donation request. Please try again later.
           </p>
         )
       }
     
       const request: DonationRequest = await response.json()
     
       console.log("request" ,request);
       
     
    return(
        <>
        </>
    )
}

export default EditPage