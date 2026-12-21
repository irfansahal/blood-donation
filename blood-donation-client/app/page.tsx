import HeroSection from "@/components/hoem/heroSection"
import HowToContectSection from "@/components/hoem/howToContect"
import LatestRequests from "@/components/hoem/latestRequests"
import { Button } from "@/components/ui/button"

export default function Page() {
  return (
       <div className="flex min-h-svh flex-col">
         <HeroSection/>
         <LatestRequests/>
         <HowToContectSection/>
       </div>
  )
}
