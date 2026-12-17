const dotenv = require("dotenv");
const app = require("./src/app");
const connectDB = require("./src/config/db");
const { migrateLegacyPostTopics } = require("./src/utils/topicUtils");

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await migrateLegacyPostTopics();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();