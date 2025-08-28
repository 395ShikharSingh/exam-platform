import zod, { email, z } from "zod";

export const signupSchema= zod.object({
    name: zod.string(),
    email: zod.email(),
    password: zod.string()
})

export const signinSchema= zod.object({
    email: zod.email(),
    password: zod.string()
})