"use server"
import { db } from "@/lib/db"
import { currentUser } from "@/modules/auth/actions"

export const getAllUserPlayGrounds = async ()=>{
    const user = await currentUser()
    try {
        const playGrounds = await db.playGround.findMany({
            where: {
                userId: user?.id
            },
            include: {
                user: true
            }
        })
        return playGrounds
    } catch (error) {
        console.log(error)
    }
}