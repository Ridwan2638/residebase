import React from "react";
import logoWhite from "../../../assets/logoWhite.png";
import { Link } from "react-router";
import landLordSideBarLogos from "./landLordSideBarLogos";

const LandLordSideBar = () => {
  return (
    <div className=" desktop:w-[20%] bg-[#045233] text-white/50 h-screen pt-5 pl-5 font-inter font-medium font-xl">
      <img src={logoWhite} alt="" className="desktop:w-21.25 desktop:h-10 " />
      <main className="mt-5">
        <h2 className="mb-5">MAIN</h2>
        <div className="flex flex-col gap-3 ml-2">
          <Link to="#" className="flex gap-2">
            <img
              src={landLordSideBarLogos.overview}
              alt=""
              className="size-5 text-white/50"
            />{" "}
            Overview
          </Link>
          <Link to="#" className="flex gap-2">
            <img
              src={landLordSideBarLogos.myProperty}
              alt=""
              className="size-5 text-white/50"
            />{" "}
            My Properties
          </Link>
          <Link to="#" className="flex gap-2">
            <img
              src={landLordSideBarLogos.tenants}
              alt=""
              className="size-5 text-white/50"
            />{" "}
            Tenants
          </Link>
          <Link to="#" className="flex gap-2">
            <img
              src={landLordSideBarLogos.applications}
              alt=""
              className="size-5 text-white/50"
            />{" "}
            Applications
          </Link>
        </div>
      </main>
      <section className="mt-5">
        <h2 className="mb-5">FINANCE</h2>
        <div className="flex flex-col gap-3 ml-2">
          <Link to="#" className="flex gap-2">
            <img
              src={landLordSideBarLogos.cashFlow}
              alt=""
              className="size-5 text-white/50"
            />{" "}
            Cash Flow
          </Link>
          <Link to="#" className="flex gap-2">
            <img
              src={landLordSideBarLogos.leaseExpiry}
              alt=""
              className="size-5 text-white/50"
            />{" "}
            Lease Expiry
          </Link>
        </div>
      </section>
      <section className="mt-5">
        <h2 className="mb-5">TOOLS</h2>
        <div className="flex flex-col gap-3 ml-2">
          <Link to="#" className="flex gap-2">
            <img
              src={landLordSideBarLogos.inspection}
              alt=""
              className="size-5 text-white/50"
            />{" "}
            Inspection
          </Link>
          <Link to="#" className="flex gap-2">
            <img
              src={landLordSideBarLogos.announcement}
              alt=""
              className="size-5 text-white/50"
            />{" "}
            Announcement
          </Link>
          <Link to="#" className="flex gap-2">
            <img
              src={landLordSideBarLogos.settings}
              alt=""
              className="size-5 text-white/50"
            />{" "}
            Settings
          </Link>
        </div>
      </section>
      <Link to="#" className="flex gap-2 mt-15">
            <img
              src={landLordSideBarLogos.properties}
              alt=""
              className="size-5 text-white/50"
            />{" "}
            Properties
          </Link>
    </div>
  );
};

export default LandLordSideBar;
