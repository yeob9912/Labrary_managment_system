
import express from "express";
import swaggerUi from "swagger-ui-express";
import fs from "fs";
import YAML from "yaml";

import errorMiddleware from "./middleware/errorMiddleware.js";
import notFoundMiddleware from "./middleware/notFoundMiddleware.js";

import userRouter from "./Route/userRegisterRoute.js";
import bookRouter from "./Route/bookRoute.js";
import borrowRouter from "./Route/borrowRoute.js";
import reservationRouter from "./Route/ReservationRoute.js";
import renwalsRouter from "./Route/renewal.routes.js";
import finrRouter from "./Route/fine.routes.js";
import paymentRouter from "./Route/payment.routes.js";
import notifcationRouter from "./Route/notifcationRoute.js";

const app = express();

// Read Swagger documentation
const swaggerDocument = YAML.parse(
    fs.readFileSync("./reservationSwagger.yaml", "utf8")
);

app.use(express.json());

// Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Application routes
app.use("/api/users", userRouter);
app.use("/api/books", bookRouter);
app.use("/api/borrows", borrowRouter);
app.use("/api/reservation", reservationRouter);
app.use("/api/renwals", renwalsRouter);
app.use("api/fine" ,finrRouter);
app.use("api/Payment" , paymentRouter );
app.use("/api/Notifcation" , notifcationRouter);

// Handle undefined routes
app.use(notFoundMiddleware);

// Handle application errors
app.use(errorMiddleware);

export default app;
