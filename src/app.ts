import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { authRoute } from "./modules/authentication/auth.route";
import { issueRoute } from "./modules/issues/issue.route";
import cors from "cors";
import globalErrorHandler from "./middleware/globalErrorHandler";

const app: Application = express();

app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:8000",
  }),
);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    message: "DevPulse Express Server",
    author: "Shahriad Hawlader",
  });
});

app.use("/api/auth", authRoute);
app.use("/api/issues", issueRoute);

//Global error handling middleware
app.use(globalErrorHandler);

export default app;
