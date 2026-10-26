import React from "react";
import currencies from "../../../components/currency/currencies";

const RentalCollectedThisYear = () => {
  const [rentCollected, setRentCollected] = React.useState(0);
  const [priceVariance, setPriceVariance] = React.useState(0);

  React.useEffect(() => {
    const baseRent = 0; // Total rent already collected rent payment last year
    const newPayment = 50000; //Total rent collected for this year
    const totalRentCollected = baseRent + newPayment; //sum of the rent payment collected in this year

    setRentCollected(totalRentCollected);

    const lastYearTotalRentCollected = 40000; //sum of the rent payment collected last year

    if (lastYearTotalRentCollected > 0) {
      const priceDifference = totalRentCollected - lastYearTotalRentCollected;
      const variance = priceDifference / lastYearTotalRentCollected;

      if (variance > 0) {
      }
      setPriceVariance(variance);
    }
  }, [rentCollected]);

  return (
    <div className="flex  font-inter w-60 h-39.25 bg-white rounded-2xl outline-none items-center">
      <div className=" flex flex-col ml-6 ">
        <p className="font-medium text-[16px] text-[#737688]">
          Collected This Year
        </p>
        <h2 className="font-semibold text-[32px] text-[#000000]my-2">
          {currencies.nigeria}
          {rentCollected}
        </h2>
        <p className="font-semibold text-[16px] text-[#045233]">
          {priceVariance > 0
            ? `+${priceVariance.toFixed(2)}% vs last year`
            : `${priceVariance.toFixed(2)}% vs last year`}
        </p>
      </div>
    </div>
  );
};

export default RentalCollectedThisYear;
