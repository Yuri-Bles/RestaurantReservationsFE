import { Link } from 'react-router-dom';
import { useAuth } from "../contexts/AuthContext";
import '../styles/navbar.css';
import logo from '../assets/LogoTransparent.png';
import NavbarButton from "../components/NavbarButton.jsx";

function Navbar() {
    const { user } = useAuth();

    return (
      <nav className="navbar">
        <Link to="/">
          <img src={logo} alt="Restaurant_Logo" />
        </Link>
        <Link to={"/"}>
            <NavbarButton>
                Home
            </NavbarButton>
        </Link>
        {["ADMIN", "EMPLOYEE"].includes(user?.body.role) && (
            <> 
                | <Link to="/TableOverview">
                    <NavbarButton>
                        Table Overview
                    </NavbarButton>
                </Link>
            </>
        )}
        {["CUSTOMER"].includes(user?.body.role) && (
            <> 
                | <Link to={"/Reservation"}>
                    <NavbarButton>
                        Make Reservation
                    </NavbarButton>
                </Link>
            </>
        )}
        | <Link to={"/Notification"}>
            <NavbarButton>
                Notifications
            </NavbarButton>
        </Link>
      </nav>
    );
}

export default Navbar;