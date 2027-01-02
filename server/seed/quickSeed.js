import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "../src/config/db.js";
import User from "../src/models/User.js";
import Service from "../src/models/Service.js";

const run = async () => {
  await connectDB();

  const passwordHash = await bcrypt.hash("RiseOps@123", 10);

  const [sanket, prathamesh] = await Promise.all([
    User.findOneAndUpdate(
      { email: "sanket@riseops.dev" },
      { name: "Sanket Bochare", email: "sanket@riseops.dev", passwordHash, role: "Engineer" },
      { upsert: true, new: true }
    ),
    User.findOneAndUpdate(
      { email: "prathamesh@riseops.dev" },
      { name: "Prathamesh Ingle", email: "prathamesh@riseops.dev", passwordHash, role: "Engineer" },
      { upsert: true, new: true }
    ),
  ]);

  await Service.findOneAndUpdate(
    { name: "Payment Gateway" },
    {
      name: "Payment Gateway",
      description: "Handles checkout and Razorpay/Stripe webhooks",
      primaryEngineer: sanket._id,
      backupEngineer: prathamesh._id,
      status: "Healthy",
    },
    { upsert: true, new: true }
  );

  console.log("Quick seed complete: Payment Gateway -> Primary: Sanket Bochare, Backup: Prathamesh Ingle");
  process.exit(0);
};

run();