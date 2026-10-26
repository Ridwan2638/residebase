
import './App.css'
import Header from './components/Header'
import LandLordSideBar from './dashboards/landlords/components/LandLordSideBar';
import LandlordDashboard from './dashboards/landlords/pages/LandlordDashboard';
import PropertyDetailsPage from './pages/PropertyDetailsPage';
import PropertyListing from './pages/PropertyListing';
import SignIn from './pages/SignIn';




function App() {

  return (
    <div>
      {/* <SignIn /> */}

    {/* <PropertyListing /> */}
    {/* < PropertyDetailsPage /> */}
    <LandlordDashboard />
     
    </div>
  )
}

export default App
