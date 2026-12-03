// Bootstrap helper: npm run set-role -- user@example.com ADMIN
import mongoose from "mongoose";

import connectDB from "../config/database.js";
import User from "../modules/users/user.model.js";
import { ROLE_VALUES } from "../constants/roles.js";

const [email, role] = process.argv.slice(2);

if (!email || !ROLE_VALUES.includes(role)) {
  console.error(
    `Usage: npm run set-role -- <email> <${ROLE_VALUES.join("|")}>`
  );
  process.exit(1);
}

await connectDB();

const user = await User.findOneAndUpdate(
  { email: email.toLowerCase() },
  { role },
  { returnDocument: "after" }
);

console.log(user ? `${user.email} is now ${user.role}` : "User not found");

await mongoose.disconnect();
process.exit(user ? 0 : 1);
