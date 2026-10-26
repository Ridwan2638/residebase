import React from 'react'

const FormNewAccount = () => {
  return (
    <form action="" className=" block w-full">
        {/* name input field started */}
          <div>
            <label
              htmlFor="full-name"
              className="block font-medium mb-1 text-[20px] "
            >
              Full Name
            </label>
            <input
              type="text"
              name="full-name"
              placeholder="John Doe"
              className="w-full bg-[#F9F5EF] px-6 outline outline-[#000000]/10 rounded-2xl h-12"
              required
            />
          </div>
          {/* name input field ended */}

          {/* email input field started */}
          <div className="mt-2">
            <label
              htmlFor="email"
              className="block font-medium mb-1 text-[20px] "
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
          {/* email input field ended */}

          {/* phone number input field started */}
          <div className="mt-2">
            <label
              htmlFor="phone"
              className="block font-medium mb-1 text-[20px] "
            >
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              placeholder="07056653273"
              className="w-full bg-[#F9F5EF] px-6 outline outline-[#000000]/10 rounded-2xl h-12"
              required
            />
          </div>
          {/* phone number input field ended */}

          
            {/* password input field started */}
          <div className="mt-2">
            <label
              htmlFor="password"
              className="block font-medium mb-1 text-[20px] "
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
          {/* password input field ended */}

          <button className="text-white w-full rounded-2xl bg-[#003366] py-3 text-xl font-semibold mt-10 desktop:mt-6 ">Create Account</button>
        </form>
  )
}

export default FormNewAccount