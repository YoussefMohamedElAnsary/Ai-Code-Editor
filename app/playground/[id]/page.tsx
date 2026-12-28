"use client"
import { SidebarInset, SidebarSeparator, SidebarTrigger } from '@/components/ui/sidebar'
import { Tooltip, TooltipContent, TooltipProvider } from '@/components/ui/tooltip'
import { TemplateFileTree } from '@/modules/playground/components/playground-explorer'
import { useFileExplorer } from '@/modules/playground/hooks/useFileExplorer'
import { usePlayGround } from '@/modules/playground/hooks/usePlayGround'
import { TemplateFile } from '@/modules/playground/lib/path-to-json'
import { TooltipTrigger } from '@/components/ui/tooltip'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Bot, FileText, Save, Settings, X } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import PlayGroundEditor from '@/modules/playground/components/playground-editor'
import { useWebContainer } from '@/modules/webcontainers/hooks/useWebContainers'
import WebContainerPreview from '@/modules/webcontainers/components/webcontainer-preview'

const MainPlayGroundPage = () => {
  const { id } = useParams<{ id: string }>()
  const { playGroundData, templateData } = usePlayGround(id)
  const [isPreviewVisible, setIsPreviewVisible] = useState(false)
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

  const {
    writeFileSync,
    isLoading: containerLoading,
    error: containerError,
    instance,
    serverUrl
  } //@ts-ignore
    = useWebContainer({ templateData })

  useEffect(() => {
    setPlayGroundId(id)
  }, [id, setPlayGroundId])

  useEffect(() => {
    if (templateData && !openFiles.length) {
      setTemplateData(templateData)
    }
  }, [setTemplateData, templateData, openFiles.length])

  const activeFile = openFiles.find((file) => file.id === activeFileId)
  const hasUnsavedChanges = openFiles.some((file) => file.hasUnsavedChanges)
  const handleFileSelect = (file: TemplateFile) => {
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
          <div>
            <h1 className='text-sm font-medium'>
              {playGroundData?.title || "Code PlayGround"}
            </h1>
            <p className='text-xs text-muted-foreground'>
              {openFiles.length} File(s) Open
              {hasUnsavedChanges && " • Unsaved changes"}
            </p>
          </div>
          <div className='ml-auto flex items-center gap-1'>
            <Tooltip>
              <TooltipTrigger>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => { }}
                  disabled={!activeFile || !activeFile.hasUnsavedChanges}
                >
                  <Save className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Save (Ctrl+S)
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => { }}
                  disabled={!hasUnsavedChanges}
                >
                  <Save className="h-4 w-4" /> All
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Save All(Ctrl+Shift+S)
              </TooltipContent>
            </Tooltip>
            <Button variant={"default"} size={"icon"}>
              <Bot className='size-4'></Bot>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button size="sm" variant="outline">
                  <Settings className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => setIsPreviewVisible(!isPreviewVisible)}
                >
                  {isPreviewVisible ? "Hide" : "Show"} Preview
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={closeAllFiles}>
                  Close All Files
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className='h-[calc(100vh-4rem)]'>
          {
            openFiles.length > 0 ? (
              <div className='h-full flex flex-col'>
                <div className='border-b bg-muted/30'>
                  <Tabs value={activeFileId || ""} onValueChange={setActiveFileId} className="w-full">
                    <div className="flex w-full items-center justify-between px-4 py-2">
                      <TabsList className="h-8 bg-transparent p-0">
                        {openFiles.map((file) => (
                          <TabsTrigger
                            key={file.id}
                            value={file.id}
                            className="relative h-8 px-3 data-[state=active]:bg-background data-[state=active]:shadow-sm group"
                          >
                            <div className="flex items-center gap-2">
                              <FileText className="h-3 w-3" />
                              <span>
                                {file.filename}.{file.fileExtension}
                              </span>
                              {file.hasUnsavedChanges && (
                                <span className="h-2 w-2 rounded-full bg-orange-500" />
                              )}
                              <span
                                className="ml-2 h-4 w-4 hover:bg-destructive hover:text-destructive-foreground rounded-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  closeFile(file.id);
                                }}
                              >
                                <X className="h-3 w-3" />
                              </span>
                            </div>
                          </TabsTrigger>
                        ))}
                      </TabsList>

                      {openFiles.length > 1 && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={closeAllFiles}
                          className="h-6 px-2 text-xs"
                        >
                          Close All
                        </Button>
                      )}
                    </div>
                  </Tabs>
                </div>
                <div className='flex-1'>
                  <ResizablePanelGroup className='h-full'>
                    <ResizablePanel defaultSize={isPreviewVisible ? 50 : 100}>
                      <PlayGroundEditor
                        activeFile={activeFile}
                        content={activeFile?.content || ""}
                        onContentChange={() => { }}
                      />
                    </ResizablePanel>
                    {
                      isPreviewVisible && (
                        <>
                          <ResizableHandle />
                          <ResizablePanel defaultSize={50}>
                            <WebContainerPreview
                              templateData={templateData}
                              instance={instance}
                              writeFileSync={writeFileSync}
                              isLoading={containerLoading}
                              serverUrl={serverUrl!}
                              forceResetup={false}
                            />
                          </ResizablePanel>
                        </>
                      )
                    }
                  </ResizablePanelGroup>
                </div>
              </div>
            )
              :
              (
                <div className="flex flex-col h-full items-center justify-center text-muted-foreground gap-4">
                  <FileText className="h-16 w-16 text-gray-300" />
                  <div className="text-center">
                    <p className="text-lg font-medium">No files open</p>
                    <p className="text-sm text-gray-500">
                      Select a file from the sidebar to start editing
                    </p>
                  </div>
                </div>
              )
          }
        </div>

      </SidebarInset>
    </TooltipProvider>
  )
}

export default MainPlayGroundPage
