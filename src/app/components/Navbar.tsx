import React from 'react'

const Navbar = () => {
  return (
    <div className='bg-[#D9D9D9] h-20 pt-10 px-4'>

        <nav className='flex place-content-between'>
            <div className='text-black text-2xl font-extrabold'>ITOO</div>

            <div className='max-md:hidden'>
                <ul className="flex space-x-16">
                    <li className="text-black text-lg 
                     cursor-pointer hover:text-blue-400">
                        Home
                    </li>
                    <li className="text-black text-lg 
                    cursor-pointer hover:text-blue-400">
                        About
                    </li>
                </ul>

            </div>

        </nav>

        
      
    </div>
  )
}

export default Navbar
