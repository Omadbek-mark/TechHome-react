import { Container } from '@mui/material';
import Navigation, { NavigationProps } from './Navigation';
import HouseHero from './HouseHero';
export default function HomeNavbar(props: NavigationProps) {
  return <div className="home-navbar"><Container className="navbar-container">
    <Navigation {...props} />
    <HouseHero />
  </Container></div>;
}
