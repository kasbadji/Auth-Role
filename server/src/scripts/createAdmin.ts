import { AuthService } from "../services/authService";

async function main() {
  try {
    const result = await AuthService.createAdmin(
      "admin2@example.com",
      "StrongPassword123",
      "Admin"
    );
    console.log("Admin created:", result.user);
  } catch (error) {
    console.error("Error creating admin:", error);
  } finally {
    process.exit();
  }
}

main();
