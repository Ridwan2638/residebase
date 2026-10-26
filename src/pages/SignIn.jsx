import React from "react";
import signup_image from "../assets/signup_image.jpg";
import FormLogin from "../components/FormLogin";
import FormNewAccount from "../components/FormNewAccount";

const SignIn = () => {

  const Form1 = <FormLogin />;
  const Form2 = <FormNewAccount />;
  const activeColor = "#FFFFFF"

  const [activeForm, setActiveForm] = React.useState(Form1);

  function handleForm1 (){
    setActiveForm(Form1);
  };
  function handleForm2 (){
    setActiveForm(Form2);
  };



  return (
    // This page cater for all users SignIn and SignUp
    <div className="flex flex-row h-dvh font-inter desktop:gap-4 mx-4 desktop:mx-0 desktop:mr-3">
      <div
        className="hidden bg-[url('../src/assets/signup_image.jpg')]] bg-cover w-[50%] m-2 rounded-2xl desktop:flex flex-col justify-center items-center"
        style={{ backgroundImage: `url(${signup_image})` }}
      >
        <article className="w-[70%] h-84.5 m-4 rounded-2xl bg-white p-2">
          <img
            src={signup_image}
            alt=""
            className="h-56.25 w-full rounded-2xl"
          />
          <h3 className=" text-sm font-semibold">
            2 Bedroom Fully Furnished Apartment
          </h3>
          <address className="text-xs font-normal text-[#737688] mb-2 ">
            Maami Island, Lagos
          </address>
          <button className="py-1 px-3 font-semibold text-col text-white bg-[#003366] rounded">
            Rent Now
          </button>
        </article>
      </div>
      <section className="flex flex-col items-center w-full desktop:w-[50%] mr-0 desktop:mr-3 h-dvh ">
        <header className="flex py-3 px-3 desktop:px-3 bg-[#FAF2E5] justify-evenly gap-4 desktop:gap-0 desktop:w-[70%] rounded-2xl desktop:rounded-4xl mt-6 mb-4">
          <h2 className={`w-fit desktop:w-[45%] ${activeForm === Form1 ? "bg-white": null} py-2 px-2 desktop:px-0 text-center rounded-xl desktop:rounded-2xl cursor-pointer`} onClick={handleForm1}>
            Login
          </h2>
          <h2 className={`w-fit desktop:w-[45%] ${activeForm === Form2 ? "bg-white": null} py-2 px-2 desktop:px-0 text-center rounded-xl desktop:rounded-4xl cursor-pointer`} onClick={handleForm2}>
            Create Account
          </h2>
        </header>

        {activeForm }
      
      </section>

      {/* Below allow you to login with email or facebook */}

      <section>

      </section>

      {/* login with email or facebook ends */}
    </div>
  );
};

export default SignIn;
