import type{ Request, Response, NextFunction } from "express";
import jwt  from "jsonwebtoken";
import { JWT_SECRET } from "./secret.js";

export const middleware= async(req: Request ,res:Response ,next:NextFunction) => {
    const sessionToken = req.headers["authorization"]

    if(!sessionToken) {
        res.status(401).json({
            error: "Invalid token"
        });
        return
    }

    try {
        const token= await jwt.verify(sessionToken, JWT_SECRET);
        if(token) {
            next()
        } else {
            return
        }
    } catch(error) {
        res.status(401).json({
            msg: error
        });
    }
}