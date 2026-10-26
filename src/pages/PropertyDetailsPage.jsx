import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import PropertyDetails from "../components/PropertyDetails";

const PropertyDetailsPage = () => {
  return (
    <div className="flex flex-col ">
      <Header />
      <main>
        <PropertyDetails />
      </main>
      <Footer />
    </div>
  );
};

export default PropertyDetailsPage;
