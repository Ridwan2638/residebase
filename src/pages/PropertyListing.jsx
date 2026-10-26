import React from "react";
import Header from "../components/Header";
import SideBarFilter from "../components/SideBarFilter";
import Footer from "../components/Footer";
import FeaturedApartments from "../components/FeaturedApartments";


const PropertyListing = () => {
  return (
    <div className="block  mt-8 desktop:mx-0 desktop:mt-0">
      <Header className="mx-2" />

      <div className="desktop:flex gap-10 mx-2 mb-8 desktop:m-0">
        <SideBarFilter />
        <FeaturedApartments />
      </div>

      <Footer />
    </div>
  );
};

export default PropertyListing;
