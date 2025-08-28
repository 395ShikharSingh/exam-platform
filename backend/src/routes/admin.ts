import type{ Request, Response } from "express";
import express from "express";
import { middleware } from "../middleware/middleware.js";
import { signupSchema, signinSchema } from "../common/zod.js";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../middleware/secret.js";

const router = express.Router();
const prismaClient= new PrismaClient();

router.post("/signin", async(req: Request, res:Response) => {
    const { success }= signinSchema.safeParse(req.body);
    if(!success) {
        res.status(401).json({
            error: "Inputs are incorrect"
        });
    }

    try{
        const user= await prismaClient.admin.findFirst({
            where: {
                email: req.body.email,
                password: req.body.password
            }
        });
        if(!user) {
            res.status(409).json({
                error: "cann't find the user"
            });
            return
        }
        
        

        const token= jwt.sign({
            id: user.id
        }, JWT_SECRET!);

        res.json({
            token: token
        })
    }catch(e) {
        res.json({
            error: e
        });
    }
});

router.post("/newTest", middleware, async(req:Request, res:Response) => {
    try{
        const {marks, time, question}= req.body;

        const newTest= await prismaClient.test.create({
            data: {
                marks: marks,
                time:  time,
                question : {
                    create: {
                        type: question.type,
                        prompt: question.prompt
                    }
                }
            }
        });
        
        res.json({
            test: newTest
        });
    } catch(e) {
        res.status(500).json({
            error: e
        });
    }
});