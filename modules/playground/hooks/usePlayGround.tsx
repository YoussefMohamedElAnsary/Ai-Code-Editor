import { useCallback, useState,useEffect } from "react";
import { TemplateFolder } from "../lib/path-to-json";
import { getPlayGroundById, saveUpdatedCode } from "../actions";
import { toast } from "sonner"


interface PlayGroundData {
    id?: string;
    title?: string;
    templateFiles?: Array<{ content?: unknown }>;
}

interface PlayGroundReturn {
    playGroundData: PlayGroundData | null
    templateData: TemplateFolder | null
    isLoading: boolean
    error: string | null
    loadPlayGround: () => Promise<void>
    saveTemplateData: (data: TemplateFolder) => Promise<void>
}

export const usePlayGround = (id: string): PlayGroundReturn => {
    const [playGroundData, setPlayGroundData] = useState<PlayGroundData | null>(null)
    const [templateData, setTemplateData] = useState<TemplateFolder | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const loadPlayGround = useCallback(async () => {
        if (!id) return
        else {
            try {
                setIsLoading(true)
                setError(null)

                const data = await getPlayGroundById(id)
                setPlayGroundData(data ?? null)
                const rawContent = data?.templateFiles?.[0]?.content
                if (typeof rawContent === "string") {
                    const parsedContent = JSON.parse(rawContent)
                    setTemplateData(parsedContent)
                    toast.success("PlayGround loaded successfully")
                    return
                }
                else {
                    const res = await fetch(`/api/template/${id}`)
                    if (!res.ok) throw new Error(`Failed to load template: ${res.status}`);

                    const templateRes = await res.json();

                    if (templateRes.templateJson && Array.isArray(templateRes.templateJson)) {
                        setTemplateData({
                            folderName: "Root",
                            items: templateRes.templateJson,
                        });
                    } else {
                        setTemplateData(
                            templateRes.templateJson || {
                                folderName: "Root",
                                items: [],
                            }
                        );
                    }
                    toast.success("Template loaded successfully");
                }

            } catch (error) {
                console.error("Error occurred while loading the PlayGround",error)
                setError("Failed to load PlayGround data")
                toast.error("Failed to load PlayGround data")
            }
            finally{
                setIsLoading(false)
            }
        }
    }, [id])

     const saveTemplateData = useCallback(async(data:TemplateFolder)=>{
    try {
      await saveUpdatedCode(id, data);
      setTemplateData(data);
      toast.success("Changes saved successfully");
    } catch (error) {
         console.error("Error saving template data:", error);
      toast.error("Failed to save changes");
      throw error;
    }
  },[id])


  useEffect(()=>{
    queueMicrotask(() => {
      void loadPlayGround()
    })
  },[loadPlayGround])

    return {
    playGroundData,
    templateData,
    isLoading,
    error,
    loadPlayGround,
    saveTemplateData,
  };
}