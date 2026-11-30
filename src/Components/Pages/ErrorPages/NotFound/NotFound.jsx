import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import Layouts from "../../Layouts/Layouts";
import State from "../../../common/State";
import "./notfound.css";

function NotFound() {
  return (
    <Layouts>
      <div className="notfound-container">
        <State
          size="page"
          title="This timeline was pruned"
          icon={<Compass size={30} />}
          actions={
            <Link
              to="/"
              className="app-btn app-btn--primary app-btn--small"
            >
              Back to the sacred timeline
            </Link>
          }
        >
          The page you were looking for doesn't exist in this universe.
        </State>
      </div>
    </Layouts>
  );
}

export default NotFound;
