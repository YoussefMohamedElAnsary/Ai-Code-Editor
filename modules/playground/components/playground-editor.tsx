"use client"
import { useRef, useEffect } from 'react'
import Editor, { type Monaco } from '@monaco-editor/react'
import { configureMonaco, defaultEditorOptions, getEditorLanguage } from '../lib/editor-config'
import type { TemplateFile } from '@/modules/playground/lib/path-to-json'

interface PlayGroundEditorProps {
    activeFile: TemplateFile | undefined,
    content: string
    onContentChange: (value: string) => void
}

const PlayGroundEditor = ({ activeFile, content, onContentChange }: PlayGroundEditorProps) => {

    const editorRef = useRef<any>(null)
    const monacoRef = useRef<Monaco | any>(null)
    const language = activeFile
        ? getEditorLanguage(activeFile.fileExtension || "")
        : "plaintext"

    useEffect(() => {
        if (!monacoRef.current || !editorRef.current) return

        const model = editorRef.current.getModel()
        if (!model) return

        try {
            monacoRef.current.editor.setModelLanguage(model, language)
        } catch (error) {
            console.warn("Failed to set editor language:", error)
        }
    }, [language])

    const handleEditorMounted = (editor: any, monaco: Monaco) => {
        editorRef.current = editor
        monacoRef.current = monaco
        console.log("Editor instance mounted:", !!editorRef.current)

        editor.updateOptions({
            ...defaultEditorOptions
        })

        configureMonaco(monaco)

        const model = editor.getModel()
        if (model) {
            monaco.editor.setModelLanguage(model, language)
        }
    }
    return (
        <div className='h-full relative'>
            <Editor
                height={"100%"}
                value={content}
                onChange={(value) => onContentChange(value || "")}
                onMount={handleEditorMounted}
                language={language}
                // @ts-ignore
                options={defaultEditorOptions}
            />
        </div>
    )
}

export default PlayGroundEditor
