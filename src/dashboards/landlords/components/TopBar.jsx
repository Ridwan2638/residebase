import React from 'react'
import alertLogo from '../../../assets/alert.svg'
import chatNotify from '../../../assets/chartNotify.svg'


const TopBar = () => {

    const notificationIcon =[chatNotify, alertLogo]

    function getNotificationImg(){
        console.log('i got the notification images')
        const notificationIcons = notificationIcon.map(notice =>{
            return <img className='bg-[#F5F5F4] rounded-full p-2 w-10 h-10' src={notice} alt="" />
        })

        return notificationIcons
    }

  return (
    <main className='flex grow bg-white py-2 justify-end'>
        <div className='flex gap-2'>
            {getNotificationImg()}
        </div>

    </main>
  )
}

export default TopBar