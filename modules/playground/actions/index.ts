"use server"

import { db } from "@/lib/db"
import { TemplateFolder } from "../lib/path-to-json"
import { currentUser } from "@/modules/auth/actions"

export const getPlayGroundById = async (id: string) => {
    try {
        const playGround = await db.playGround.findUnique({
            where: { id },
            select: {
                title:true,
                templateFiles: {
                    select: {
                        content: true
                    }
                }
            }
        })
        return playGround
    } catch (error) {
        console.log(error)
    }
}

export const saveUpdatedCode = async (playGroundId: string, data: TemplateFolder) => {
    const user = await currentUser()
    if (!user) return null

    try {
        const updatedPlayGround = await db.templateFile.upsert({
            where: {
                playgroundId: playGroundId
            },
            update: {
                content: JSON.stringify(data)
            },
            create: {
                playgroundId: playGroundId,
                content: JSON.stringify(data)

            }
        })
        return updatedPlayGround

    } catch (error) {
        console.log(error)
    }
}