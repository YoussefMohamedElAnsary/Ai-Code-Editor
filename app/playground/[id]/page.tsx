"use client"
import { SidebarInset, SidebarSeparator, SidebarTrigger } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { TemplateFileTree } from '@/modules/playground/components/playground-explorer'
import { usePlayGround } from '@/modules/playground/hooks/usePlayGround'
import { useParams } from 'next/navigation'

const MainPlayGroundPage = () => {
  const { id } = useParams<{ id: string }>()
  const { playGroundData, templateData } = usePlayGround(id)
  console.log(`playgroundData: ${playGroundData}`)
  console.log(`templateData: ${templateData}`)

  const activeFile = "sample.txt"

  return (
    <TooltipProvider>
      <TemplateFileTree
        data={templateData!}
        onFileSelect={()=>{}}
        selectedFile={activeFile}
        title="File Explorer"
        onAddFile={()=>{}}
        onAddFolder={()=>{}}
        onDeleteFile={()=>{}}
        onDeleteFolder={()=>{}}
        onRenameFile={()=>{}}
        onRenameFolder={()=>{}}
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
