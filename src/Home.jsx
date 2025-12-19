import { Link } from "react-router-dom";
// import "./HomePage.css";

function Home() {
  return (
    <div className="home-container">
      <h1>Welcome to Todo App</h1>

      <div className="home-buttons">
        <Link to="/login" className="btn">Login</Link>
        <Link to="/register" className="btn">Register</Link>
      </div>
    </div>
  );
}
export default Home;