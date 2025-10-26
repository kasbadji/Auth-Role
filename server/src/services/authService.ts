import ApiError from "../utils/ApiError";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../config/db"

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = '1h';
 if (!JWT_SECRET) throw new Error("JWT_SECRET not defined");

export class AuthService {
    static generateToken(userId: number, role: string) {
        return jwt.sign(
            {userId, role}, JWT_SECRET as string, {expiresIn: JWT_EXPIRES_IN}
        );
    }

    static verifyToken(token: string) {
        try {
            return jwt.verify(token, JWT_SECRET as string);
        }
        catch (error) {
            throw new ApiError(401, 'Invalid or expired token');
        }
    }

    static async registerUser(email: string, password: string, name:string) {
        const existUser = await prisma.user.findUnique({where: {email}});
        if (existUser) {
            throw new ApiError(400, 'User already exists');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await prisma.user.create({
            data: {
                email, password: hashedPassword, name, role: 'USER'
            }
        });

        const token = AuthService.generateToken(newUser.id, newUser.role);
        const {password: _, ...safeUser} = newUser;
        return {user: safeUser, token};
    }

    static async loginUser(email: string, password: string) {
        const user = await prisma.user.findUnique({where: {email}});
        if (!user) {
            throw new ApiError(400, 'Invalid email or password');
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            throw new ApiError(400, 'Invalid email or password');
        }

        const token = AuthService.generateToken(user.id, user.role);
        const { password: _, ...safeUser } = user;
        return { user: safeUser, token };
    }

    static async createAdmin(email: string, password: string, name: string) {
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            throw new ApiError(400, 'User already exists');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newAdmin = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role: 'ADMIN',
            },
        });
        const token = AuthService.generateToken(newAdmin.id, newAdmin.role);
        const { password: _, ...safeUser } = newAdmin;
        return { user: safeUser, token };
    }


}
