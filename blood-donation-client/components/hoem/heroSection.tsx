import Image from "next/image"
import Link from "next/link"

import bacgroundImage from "../../app/assets/Gemini_Generated_Image_32fddc16ad0e0c26.jpeg"
import heroImage from "../../app/assets/Blood Donation Test Tube Mixing.png"

const HeroSection = () => {
    return(
        <>
         <div className='w-full bg-[#f90606] bg-cover bg-center bg-no-repeat' style={{ backgroundImage: `url(${bacgroundImage.src})` }}>
            <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 px-4 py-14 md:flex-row md:justify-between md:py-20">

                {/* Left part: heading + button */}
                <div className="flex flex-col items-center gap-6 text-center md:w-1/2 md:items-start md:text-left">
                    <h1 className="max-w-xl text-3xl font-bold leading-tight text-[#fa0a0a] sm:text-4xl lg:text-5xl">
                        Donate Blood. Save Lives. Instantly
                    </h1>
                    <p className=" text-[#fa0a0a]">
                        Connect with blood doners worldwide through our AI-powered platform. Every donation saves up to 3 lives 
                    </p>
                    <div className="flex gap-3">
<Link
                        href="/sign-up"
                        className="rounded-md border-2  bg-[#fc0b0b] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#fc0b0b]"
                    >
                        Join as a donor
                    </Link>

                    <Link
                        href="/searchDoners"
                        className="rounded-md border-2  border-[#fc0b0b] text-red-600 px-6 py-3 text-sm font-semibold  shadow-sm "
                    >
                        Search Donors
                    </Link>
                    </div>
                </div>

                {/* Right part: image */}
                <div className="w-full md:w-1/2">
                    <Image
                        src={heroImage}
                        alt="Student and tutor learning together"
                        className="h-auto w-full rounded-2xl shadow-xl"
                    />
                </div>

            </div>
        </div>
        </>
    )
}

export default HeroSection