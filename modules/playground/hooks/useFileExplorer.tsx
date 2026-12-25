import { create } from 'zustand'

import { TemplateFile, TemplateFolder } from '../lib/path-to-json'
import { generateFileId } from '../lib'

interface OpenFile {
    id: string,
    filename: string,
    fileExtension: string,
    hasUnsavedChanges: boolean,
    content: string,
    originalContent: string
}

interface FileExplorerState {
    playgroundId: string
    templateFolder: TemplateFolder | null
    openFiles: OpenFile[]
    activeFileId: string | null
    editorContent: string

    setPlayGroundId: (id: string) => void
    setTemplateData: (data: TemplateFolder | null) => void
    setOpenFiles: (files: OpenFile[]) => void
    setActiveFileId: (fileId: string | null) => void
    setEditorContent: (content: string) => void

    openFile: (file: TemplateFile) => void
    closeFile: (fileId: string) => void
    closeAllFiles: () => void
}

export const useFileExplorer = create<FileExplorerState>((set, get) => ({
    templateFolder: null,
    playgroundId: "",
    openFiles: [] satisfies OpenFile[],
    activeFileId: null,
    editorContent: "",

    setTemplateData: (data) => set({ templateFolder: data }),
    setPlayGroundId: (id) => set({ playgroundId: id }),
    setOpenFiles: (files) => set({ openFiles: files }),
    setActiveFileId: (fileId) => set({ activeFileId: fileId }),
    setEditorContent: (content) => set({ editorContent: content }),

    openFile: (file) => {
        const fileId = generateFileId(file, get().templateFolder!)
        const { openFiles } = get()
        const existingFile = openFiles?.find((f) => f.id === fileId)

        if (existingFile) {
            set({ activeFileId: fileId, editorContent: existingFile.content })
            return
        }
        const newOpenFile: OpenFile = {
            ...file,
            id: fileId,
            hasUnsavedChanges: false,
            content: file.content || "",
            originalContent: file.content || ""
        }
        set((state) => ({
            openFiles: [...state.openFiles, newOpenFile],
            activeFileId: fileId,
            editorContent: file.content || ""
        }))
    },
    closeFile: (fileId) => {
        const { openFiles, activeFileId } = get()
        const remainingFiles = openFiles.filter((file) => file.id !== fileId)

        let newActiveFileId = activeFileId
        let newEditorContent = get().editorContent

        if(activeFileId === fileId){
            if(remainingFiles.length> 0){
                const lastFile = remainingFiles[remainingFiles.length-1]
                newActiveFileId = lastFile.id
                newEditorContent = lastFile.content
            }
            else{
                newActiveFileId = null 
                newEditorContent = ''
            }
        }
        set({
            openFiles: remainingFiles,
            activeFileId: newActiveFileId,
            editorContent: newEditorContent
        })
    },
    closeAllFiles() {
        set({
            openFiles:[],
            activeFileId: null,
            editorContent: ''
        })
    },

}))