import { templatePaths } from "@/lib/templates";
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import fs from "fs/promises";
import path from "path";
import { readTemplateStructureFromJson, saveTemplateStructureToJson } from "@/modules/playground/lib/path-to-json";

function validateJsonStructure(data: unknown): boolean {
    try {
        JSON.parse(JSON.stringify(data)); // Ensures it's serializable
        return true;
    } catch (error) {
        console.error("Invalid JSON structure:", error);
        return false;
    }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    if (!id) {
        return Response.json({ error: "Missing playground id" }, { status: 400 })
    }

    const playground = await db.playGround.findUnique({
        where: { id }
    })

    if (!playground) {
        return Response.json({ error: "Missing playground" }, { status: 400 })
    }

    const templateKey = playground.template as keyof typeof templatePaths
    const templatePath = templatePaths[templateKey]

    if (!templatePath) {
        return Response.json({ error: "Invalid template" }, { status: 400 })
    }

    try {
        const inputPath = path.join(process.cwd(), templatePath)
        const outputFile = path.join(process.cwd(), `output/${templateKey}.json`)

        await saveTemplateStructureToJson(inputPath, outputFile)
        const result = await readTemplateStructureFromJson(outputFile)

        if (!validateJsonStructure(result.items)) {
            return Response.json({ error: "Invalid JSON structure" }, { status: 500 });
        }

        await fs.unlink(outputFile)

        return Response.json({ success: true, templateJson: result }, { status: 200 });
    } catch (error) {
        console.error("Error generating template JSON:", error);
        return Response.json({ error: "Failed to generate template" }, { status: 500 });
    }
}


