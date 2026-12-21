"use server"
import { db } from "@/lib/db"
import { currentUser } from "@/modules/auth/actions"
import { revalidatePath } from "next/cache"

export const getAllUserPlayGrounds = async () => {
    const user = await currentUser()
    try {
        const playGrounds = await db.playGround.findMany({
            where: {
                userId: user?.id
            },
            include: {
                user: true,
                starMarks: {
                    where:{
                        userId:user?.id!
                    },
                    select:{
                        isMarked:true
                    }
                }
            }
        })
        return playGrounds
    } catch (error) {
        console.log(error)
    }
}

export const createPlayGround = async (data: {
    title: string;
    template: "REACT" | "NEXTJS" | "EXPRESSJS" | "VUE" | "HONO" | "ANGULAR";
    description?: string;
}) => {
    const user = await currentUser()
    const { title, template, description } = data

    try {
        const createdPlayGround = await db.playGround.create({
            data:
            {
                title: title,
                description: description,
                template: template,
                userId: user?.id!
            }
        })
        return createdPlayGround
    } catch (error) {
        console.log(error)
    }
}

export const deletePlayGroundById = async (playGroundId: string) => {
    const user = await currentUser()
    try {
        await db.playGround.delete({
            where: {
                id: playGroundId
            }
        })
        revalidatePath("/dashboard")
    } catch (error) {
        console.log(error)
    }

}

export const editPlayGroundById = async (playGroundId: string, data: { title: string, description: string }) => {
    try {
        await db.playGround.update({
            where: {
                id: playGroundId
            },
            data: data
        })
        revalidatePath("/dashboard")
    } catch (error) {
        console.log(error)
    }
}

export const duplicatePlayGroundById = async (playgroundId: string) => {
    try {
        const originalPlayGround = await db.playGround.findUnique({
            where: {
                id: playgroundId
            }
            //todo: add template files
        })
        if (!originalPlayGround) {
            throw new Error("This playground does not exist")
        }
        const duplicatePlayGround = await db.playGround.create({
            data: {
                title: `${originalPlayGround.title} (Copy)`,
                description: originalPlayGround.description,
                template: originalPlayGround.template,
                userId: originalPlayGround.userId
                //todo: add template files

            }
        })
        revalidatePath("/dashboard")
    } catch (error) {
        console.log(error)
    }
}

export const toggleStarMarked = async (playGroundId: string, isChecked: boolean) => {
    const user = await currentUser()
    const userId = user?.id
    if (!userId) {
        throw new Error("This user does not exist")
    }
    try {
        if (isChecked) {
            await db.starMark.create({
                data: {
                    userId: userId,
                    playgroundId: playGroundId,
                    isMarked: isChecked
                }
            })
        }
        else {
            await db.starMark.delete({
                where: {
                    userId_playgroundId: {
                        playgroundId: playGroundId,
                        userId: userId
                    }
                }
            })
        }
        revalidatePath("/dashboard")
        revalidatePath("/dashboard", "layout")
        return { success: true, isMarked: isChecked }
    } catch (error) {
        console.log(error)
        return {success: false, error: "Failed to toggle star"}
    }
}