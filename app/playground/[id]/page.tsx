"use client"
import { SidebarInset, SidebarSeparator, SidebarTrigger } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { TemplateFileTree } from '@/modules/playground/components/playground-explorer'
import { useFileExplorer } from '@/modules/playground/hooks/useFileExplorer'
import { usePlayGround } from '@/modules/playground/hooks/usePlayGround'
import { TemplateFile } from '@/modules/playground/lib/path-to-json'
import { useParams } from 'next/navigation'
import { useEffect } from 'react'

const MainPlayGroundPage = () => {
  const { id } = useParams<{ id: string }>()
  const { playGroundData, templateData } = usePlayGround(id)
  const {
    activeFileId,
    closeFile,
    closeAllFiles,
    openFile,
    openFiles,
    setTemplateData,
    setActiveFileId,
    setOpenFiles,
    setPlayGroundId
  } = useFileExplorer()

  useEffect(() => {
    setPlayGroundId(id)
  }, [id, setPlayGroundId])

  useEffect(() => {
    if (templateData && !openFiles.length) {
      setTemplateData(templateData)
    }
  }, [setTemplateData, templateData, openFiles.length])

  const activeFile = openFiles.find((file)=>file.id===activeFileId)
  const hasUnsavedChanges = openFiles.some((file)=>file.hasUnsavedChanges)
  const handleFileSelect = (file: TemplateFile)=> {
    openFile(file)
  }

  return (
    <TooltipProvider>
      <TemplateFileTree
        data={templateData!}
        onFileSelect={handleFileSelect}
        selectedFile={activeFile}
        title="File Explorer"
        onAddFile={() => { }}
        onAddFolder={() => { }}
        onDeleteFile={() => { }}
        onDeleteFolder={() => { }}
        onRenameFile={() => { }}
        onRenameFolder={() => { }}
      />
      <SidebarInset className="min-h-screen overflow-x-hidden bg-background">
        <header className='sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4'>
          <SidebarTrigger className="-ml-1" />
          <SidebarSeparator orientation='vertical' className="mr-2 h-4" />
          <h1 className='text-sm font-medium'>
            {playGroundData?.title || "Code PlayGround"}
          </h1>
        </header>
      </SidebarInset>
    </TooltipProvider>
  )
}

export default MainPlayGroundPage
