import { useState, useCallback } from "react"

interface AiSuggestionsState {
    isEnabled: boolean,
    isLoading: boolean,
    suggestion: string | null,
    postition: { line: number, column: number } | null
    decoration: string[]
}

interface useAiSuggestionsReturn extends AiSuggestionsState {
    toggleEnabled: () => void
    fetchSuggestion: (type: string, editor: any) => Promise<void>
    acceptSuggestion: (editor: any, monaco: any) => void
    rejectSuggestion: (editor: any) => void
    clearSuggestion: (editor: any) => void
}

export const useAiSuggestions = (): useAiSuggestionsReturn => {
    const [state, setState] = useState<AiSuggestionsState>({
        isEnabled: true,
        suggestion: null,
        isLoading: false,
        postition: null,
        decoration: []
    })

    const toggleEnabled = useCallback(() => {
        setState((prev) => ({ ...prev, isEnabled: !prev.isEnabled }))
    }, [])

    const fetchSuggestion = useCallback(async (type: string, editor: any) => {
        setState((currentState) => {
            if (!currentState.isEnabled) {
                return currentState
            }
            if (!editor) {
                return currentState
            }

            const model = editor.getModel()
            const cursorPosition = editor.getPosition()

            if (!model || !cursorPosition) {
                return currentState
            }

            const newState = { ...currentState, isLoading: true };

            void (async () => {
                try {
                    const payload = {
                        fileContent: model.getValue(),
                        cursorLine: cursorPosition.lineNumber - 1,
                        cursorColumn: cursorPosition.column - 1,
                        suggestionType: type
                    }

                    const response = await fetch("/api/code-suggestions", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(payload)
                    })

                    if (!response.ok) {
                        throw new Error(`API responded with status ${response.status}`)
                    }

                    const data = await response.json()

                    if (data.suggestion) {
                        const suggestionText = data.suggestion.trim()
                        setState((prev) => ({
                            ...prev,
                            suggestion: suggestionText.trim(),
                            postition: {
                                line: cursorPosition.row,
                                column: cursorPosition.column
                            },
                            isLoading: false
                        }))
                    }
                    else {
                        console.warn("No suggestion recieved from API")
                        setState((prev) => ({
                            ...prev,
                            isLoading: false
                        }))
                    }
                } catch (error) {
                    console.error("Error fetching code suggestion:", error)
                    setState((prev) => ({
                        ...prev,
                        isLoading: false
                    }))
                }
            })()
            return newState
        })
    }, [])

    const acceptSuggestion = useCallback((editor: any, monaco: any) => {
        setState((currentState) => {
            if (!currentState.suggestion || !currentState.postition || !editor || !monaco) {
                return currentState
            }

            const { line, column } = currentState.postition
            const sanitizedSuggestion = currentState.suggestion.replace(/^\d+:\s*/gm, "")

            editor.executeEdits("", [
                {
                    range: new monaco.Range(line, column, line, column),
                    text: sanitizedSuggestion,
                    forceMoveMarkers: true,
                }
            ])
            if (editor && currentState.decoration.length > 0) {
                editor.deltaDecorations(currentState.decoration, [])
            }
            return {
                ...currentState,
                suggestion: null,
                postition: null,
                decoration: []
            }
        })

    }, [])

    const rejectSuggestion = useCallback((editor: any) => {
        setState((currentState) => {
            if (editor && currentState.decoration.length > 0) {
                editor.deltaDecorations(currentState.decoration, [])
            }
            return {
                ...currentState,
                suggestion: null,
                postition: null,
                decoration: []
            }
        })
    }, []
    )

    const clearSuggestion = useCallback((editor: any) => {
        setState((currentState) => {
            if (editor && currentState.decoration.length > 0) {
                editor.deltaDecorations(currentState.decoration, []);
            }
            return {
                ...currentState,
                suggestion: null,
                position: null,
                decoration: [],
            };
        });
    }, []);


    return {
        ...state,
        toggleEnabled,
        fetchSuggestion,
        acceptSuggestion,
        rejectSuggestion,
        clearSuggestion
    }
}