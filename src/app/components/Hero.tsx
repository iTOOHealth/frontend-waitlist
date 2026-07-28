import React from 'react'
import Image from 'next/image'
import Form from './Form'

const Hero = () => {
  return (
    <div className="bg-[#0F766E] h-fit py-10 relative">
        <div className='text-white p-5 pt-10 max-md:text-center'>

          <div className= "md:flex flex-col place-content-center self-center items-center text-center">

            <div>
              <div className="flex flex-col space-y-0 mt-8 text-center">
                <h1 className='font-serif text-6xl font-extrabold ml-4'>ITOO</h1>
                <h2 className='font-serif text-3xl font-bold leading-relaxed'>Optimize your vision, effortlessly.</h2>

              </div> 
              <div className = "self-center items-center md:mx-auto w-90 -ml-4 place-content-center flex">
                <p className='text-white text-center mt-1 text-xl px-0 
                max-md:font-thin leading-snug font-serif'>
                  Access premium eye care, personalized 
                  curation, and seamless management with
                  iTOO, your complete vision solution. Join 
                  the waitlist to be first in line.
                </p>
              </div> 
            </div>

            <div>
              <Form/>
            </div>
            <div>
              <button className='h-15 max-md:w-80 w-100 bg-white rounded-xl mt-10
              text-[#0F766E] font-mono cursor-pointer font-bold text-lg'>
                Join Waitlist

              </button>
              <p className='text-white text-center mt-5 text-lg px-0 
              max-md:font-thin leading-snug font-serif'>
                No spam. Founding members get launch pricing & early features.

              </p>
            </div>
          </div>

          


            
        </div>
        <div className="absolute top-50 left-8 w-10 h-10 md:left-0">
          <Image src={"/images/icon2.png"} alt="" 
          className="art-1" fill />
        </div>
        <div className="absolute top-50 right-10 w-10 h-10">
          <Image src={"/images/icon2.png"} alt="" 
          fill className="art-2" />
        </div>
        <div className="absolute top-136 left-1/2 w-10 h-10">
          <Image src={"/images/icon2.png"} alt="" 
          fill className="art-2" />
        </div>
        <div className="absolute top-170 left-0 w-7 h-7">
          <Image src={"/images/icon.png"} alt="" 
          fill className="art-3" />
        </div>


        
    </div>
  )
}

export default Hero
