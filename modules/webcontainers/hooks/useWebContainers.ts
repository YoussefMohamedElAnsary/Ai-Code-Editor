import { useState, useEffect, useCallback } from "react";
import { WebContainer } from "@webcontainer/api"
import { TemplateFolder } from "@/modules/playground/lib/path-to-json";

interface UseWebContainerProps {
    templateData: TemplateFolder
}

interface UseWebContainerReturn {
    serverUrl: string | null
    isLoading: boolean
    instance: WebContainer | null
    error: string | null
    writeFileSync: (path: string, content: string) => Promise<void>
    destroy: () => void
}

export const useWebContainer = ({ templateData }: UseWebContainerProps): UseWebContainerReturn => {
    const [serverUrl, setServerUrl] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [instance, setInstance] = useState<WebContainer | null>(null)
    const [error, setError] = useState<string | null>(null)


    useEffect(() => {
        let mounted = true

        async function initializeWebContainer() {
            try {
                const webcontainerInstance = await WebContainer.boot();
                if (!mounted) return
                setInstance(webcontainerInstance)
                setIsLoading(false)
            } catch (error) {
                console.error("Failed to initialize web container: ", error)
                if (mounted) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Failed to initialize web container"
                    )
                    setIsLoading(false)
                }
            }
        }
        initializeWebContainer()

        return () => {
            mounted = false
            if (instance) {
                instance.teardown()
            }
        }
    }, [])

    const writeFileSync = useCallback(async (path: string, content: string): Promise<void> => {
        if (!instance) {
            throw new Error("Web container instance is not available")
        }

        try {
            const pathParts = path.split("/")
            const folderPath = pathParts.slice(0, -1).join("/")

            if (folderPath) {
                await instance.fs.mkdir(folderPath, { recursive: true }) //creates folders recursively
            }

            await instance.fs.writeFile(path, content)
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Failed to write file"
            console.error(`Failed to write file at ${path}:`, error)
            throw new Error(`Failed to write file at ${path}:${errorMessage}`)
        }
    }, [instance])
    const destroy = useCallback(() => {
        if (instance) {
            instance.teardown
            setInstance(null)
            setServerUrl(null)
        }
    }, [instance])

    return { serverUrl, isLoading, error, instance, writeFileSync, destroy }
}