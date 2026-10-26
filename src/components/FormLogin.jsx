import React from 'react'

const FormLogin = () => {

    
  return (
    <form action="" className=" block w-full">
          <h2 className="text-[24px] font-bold text-left">Welcome Back</h2>
          <p className="mb-4 text-[#737688]">Login to access your saved listings, applications and portal.</p>
          <div>
            <label
              htmlFor="email"
              className="block font-medium mb-2 text-[20px] "
            >
              Email
            </label>
            <input
              type="email"
              name="email"
              placeholder="example@gmail.com"
              className="w-full bg-[#F9F5EF] px-6 outline outline-[#000000]/10 rounded-2xl h-12"
              required
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="password"
              className="block font-medium mb-2 text-[20px] "
            >
              Password
            </label>
            <input
              type="password"
              placeholder="Enter Password"
              name="password"
              className="w-full bg-[#F9F5EF] px-6 outline outline-[#000000]/10 rounded-2xl h-12"
              required            
            />
          </div>

          <button className="text-white w-full rounded-2xl bg-[#003366] py-3 text-xl font-semibold mt-10 desktop:mt-6 ">Login</button>
        </form>
  )
}

export default FormLogin