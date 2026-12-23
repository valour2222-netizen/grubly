const { createInvite } = require("../restaurant-menu-store");

const restaurantId = process.argv[2];
if (!restaurantId) {
  console.error("Usage: npm run create-menu-invite -- <restaurant-id>");
  process.exitCode = 1;
} else {
  try {
    const code = createInvite(restaurantId);
    console.log(`Restaurant: ${restaurantId}`);
    console.log(`One-time owner invitation code: ${code}`);
    console.log("Share this code only with the restaurant owner. It is stored as a hash and can only be claimed once.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
