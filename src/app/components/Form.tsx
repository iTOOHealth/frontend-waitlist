import React from 'react'
import { MdOutlinePerson2 } from "react-icons/md";


const Form = () => {
  return (
    <div className="md:mt-10 mt-2">
        <form action="">
            <div className="relative">
                <input
                placeholder='Enter your name' 
                type="text" 
                className='h-15 max-md:w-80 w-100 
                rounded-xl border-2 border-gray-300 px-10'/>
                
                <div className="absolute left-2 
                flex items-center  top-5 max-md:left-6 max-sm:left-6">
                    <MdOutlinePerson2 className='text-gray-400 text-xl '/>

                </div>
            </div>

            <div className="relative mt-5">
                <input
                placeholder='Enter your name' 
                type="email" 
                className='h-15 max-md:w-80 w-100 
                rounded-xl border-2 border-gray-300 px-10'/>
                
                <div className="absolute left-2 
                flex items-center  top-5 max-md:left-6 max-sm:left-6">
                    <MdOutlinePerson2 className='text-gray-400 text-xl '/>

                </div>
            </div>
            
        </form>
      
    </div>
  )
}

export default Form
