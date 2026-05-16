import express from "express";
import similarityRoutes from "./routes/similarity.routes";

const app = express();
const PORT = process.env.PORT || 3003;

app.use(express.json());

app.use("/similarity", similarityRoutes);

app.listen(PORT, () => {
  console.log(`Similarity Service running on port ${PORT}`);
});
