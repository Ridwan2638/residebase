import React from 'react'
import { getProperty } from '../services/propertyService';
import heart from "../assets/heart.svg"
import sitting_1 from "../assets/sitting_1.jpg"


const PropertyCard = () => {

  // const [property, setProperty] = React.useState();
  // const [loading, setLoading] = React.useState(false);

  // React.useEffect(() =>{
  //   getProperty()
  //   .then(data => {
  //     console.log(data)
  //   })
  //   // .catch(() =>)

  // },[])


  return (
    
    // This is the card for property
    <article className='relative h-64 desktop:h-78 w-46 desktop:w-67.5 font-semibold' >
      
        <p className='absolute top-3 left-3 px-4 py-1.5 bg-white rounded-2xl '>Available</p>
        <img src={heart} alt="" className='absolute top-3 right-3' />
     
      <img src={sitting_1} alt="" className='w-full h-46 desktop:h-64 rounded-3xl mb-2' />
      <h3 className=' text-sm' >3 Bedroom Apartment</h3>
      <p className='text-base text-[#003366]'>&#8358;800,000<span className='text-xs text-[#737688]'>/year</span></p>
      <address className='text-xs font-normal text-[#737688] '>Aguda Surulere</address>


    </article>
    // property card ends

  )
}

export default PropertyCard