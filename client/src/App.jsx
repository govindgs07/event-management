import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Events from "./pages/Events.jsx";
import EventDetails from "./pages/EventDetails.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import MyRegistrations from "./pages/MyRegistrations.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminParticipants from "./pages/AdminParticipants.jsx";

const Page = ({ children }) => <div className="container">{children}</div>;

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/login" element={<Page><Login /></Page>} />
          <Route path="/register" element={<Page><Register /></Page>} />
          <Route
            path="/my-registrations"
            element={
              <ProtectedRoute role="student">
                <Page><MyRegistrations /></Page>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <Page><AdminDashboard /></Page>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/events/:id/participants"
            element={
              <ProtectedRoute role="admin">
                <Page><AdminParticipants /></Page>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Page><h2>404 - Page not found</h2></Page>} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
