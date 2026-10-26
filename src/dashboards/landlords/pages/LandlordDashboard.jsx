import React from 'react'
import LandLordSideBar from '../components/LandLordSideBar'
import TopBar from '../components/TopBar'
import Overview from './Overview'



const LandlordDashboard = () => {
  return (
    <div className='flex w-screen'>
        <LandLordSideBar />
        <div className='flex flex-col w-full'>
          <div >
            <TopBar/>
          </div>
          
        <div className='flex bg-[#F4F5F5] gap-2 m-4'>
          <Overview />
        </div>
        </div>
        
        

    </div>
  )
}

export default LandlordDashboard