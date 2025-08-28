import type{ Request, Response } from "express";
import express from "express";
import { middleware } from "../middleware/middleware.js";
import { signupSchema, signinSchema } from "../common/zod.js";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { JWT_SECRET } from "../middleware/secret.js";

const prismaClient= new PrismaClient();
const router= express.Router();


router.post("/signup", async(req:Request, res:Response) => {
    try {
        const { success }= signupSchema.safeParse(req.body);
        if(!success) {
            res.status(401).json({
                msg: "Invalid schema"
            });
            return
        }
    
        const existingUser= await prismaClient.user.findFirst({
            where: {
                email: req.body.email
            }
        });
        if(existingUser){
            res.status(409).json({
                msg: "User already exists"
            });
        }
        const hashedPassword= await bcrypt.hash(req.body.password, 10);

        const user= await prismaClient.user.create({
            data: {
                name: req.body.name,
                email: req.body.email,
                password: hashedPassword
            }
        });

        res.json({
            msg: "User create succesfully",
            email: req.body.email
        })

    } catch(e) {
        res.json({
            error: e
        });
    }

});

router.post("signin", async(req: Request, res:Response) => {
    const { success }= signinSchema.safeParse(req.body);
    if(!success) {
        res.status(401).json({
            error: "Inputs are incorrect"
        });
    }

    try{
        const user= await prismaClient.user.findFirst({
            where: {
                email: req.body.email,
            }
        });
        if(!user) {
            res.status(409).json({
                error: "cann't find the user"
            });
            return
        }

        const isPasswordValid= await bcrypt.compare(req.body.password, user.password);
        if(!isPasswordValid){
            res.status(400).json({
                error: "invalid password"
            });
            return
        }
        
        if (!JWT_SECRET) {
            res.status(500).json({
                error: "JWT secret not configured"
            });
            return;
        }
        
        const token= jwt.sign({
            id: user.id
        }, JWT_SECRET);

        res.json({
            token: token
        })
    }catch(e) {
        res.json({
            error: e
        });
    }
});



module.exports= router;