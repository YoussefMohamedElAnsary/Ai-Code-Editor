"use client"
import { SidebarInset, SidebarSeparator, SidebarTrigger } from '@/components/ui/sidebar'
import { Tooltip, TooltipContent, TooltipProvider } from '@/components/ui/tooltip'
import { TemplateFileTree } from '@/modules/playground/components/playground-explorer'
import { useFileExplorer } from '@/modules/playground/hooks/useFileExplorer'
import { usePlayGround } from '@/modules/playground/hooks/usePlayGround'
import { TemplateFile, TemplateFolder } from '@/modules/playground/lib/path-to-json'
import { TooltipTrigger } from '@/components/ui/tooltip'
import { useParams } from 'next/navigation'
import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { AlertCircle, Bot, FileText, FolderOpen, Save, Settings, X } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import PlayGroundEditor from '@/modules/playground/components/playground-editor'
import { useWebContainer } from '@/modules/webcontainers/hooks/useWebContainers'
import WebContainerPreview from '@/modules/webcontainers/components/webcontainer-preview'
import LoadingStep from '@/modules/playground/components/loader'
import { findFilePath } from '@/modules/playground/lib'
import ToggleAI from '@/modules/playground/components/toggle-ai'

const MainPlayGroundPage = () => {
  const { id } = useParams<{ id: string }>()
  const { playGroundData, templateData, isLoading, error, saveTemplateData } = usePlayGround(id)
  const [isPreviewVisible, setIsPreviewVisible] = useState(true)
  const {
    activeFileId,
    closeFile,
    closeAllFiles,
    openFile,
    openFiles,
    setTemplateData,
    setActiveFileId,
    setOpenFiles,
    setPlayGroundId,

    handleAddFile,
    handleAddFolder,
    handleDeleteFile,
    handleDeleteFolder,
    handleRenameFile,
    handleRenameFolder,
    updateFileContent
  } = useFileExplorer()

  const {
    writeFileSync,
    isLoading: containerLoading,
    error: containerError,
    instance,
    serverUrl
  } //@ts-ignore
    = useWebContainer({ templateData })

  const lastSyncedContent = useRef<Map<string, string>>(new Map())

  useEffect(() => {
    setPlayGroundId(id)
  }, [id, setPlayGroundId])

  useEffect(() => {
    if (templateData && !openFiles.length) {
      setTemplateData(templateData)
    }
  }, [setTemplateData, templateData, openFiles.length])

  // Create wrapper functions that pass saveTemplateData
  const wrappedHandleAddFile = useCallback(
    (newFile: TemplateFile, parentPath: string) => {
      return handleAddFile(
        newFile,
        parentPath,
        writeFileSync!,
        instance,
        saveTemplateData
      );
    },
    [handleAddFile, writeFileSync, instance, saveTemplateData]
  );

  const wrappedHandleAddFolder = useCallback(
    (newFolder: TemplateFolder, parentPath: string) => {
      return handleAddFolder(newFolder, parentPath, instance, saveTemplateData);
    },
    [handleAddFolder, instance, saveTemplateData]
  );

  const wrappedHandleDeleteFile = useCallback(
    (file: TemplateFile, parentPath: string) => {
      return handleDeleteFile(file, parentPath, saveTemplateData);
    },
    [handleDeleteFile, saveTemplateData]
  );

  const wrappedHandleDeleteFolder = useCallback(
    (folder: TemplateFolder, parentPath: string) => {
      return handleDeleteFolder(folder, parentPath, saveTemplateData);
    },
    [handleDeleteFolder, saveTemplateData]
  );

  const wrappedHandleRenameFile = useCallback(
    (
      file: TemplateFile,
      newFilename: string,
      newExtension: string,
      parentPath: string
    ) => {
      return handleRenameFile(
        file,
        newFilename,
        newExtension,
        parentPath,
        saveTemplateData
      );
    },
    [handleRenameFile, saveTemplateData]
  );

  const wrappedHandleRenameFolder = useCallback(
    (folder: TemplateFolder, newFolderName: string, parentPath: string) => {
      return handleRenameFolder(
        folder,
        newFolderName,
        parentPath,
        saveTemplateData
      );
    },
    [handleRenameFolder, saveTemplateData]
  );

  const activeFile = openFiles.find((file) => file.id === activeFileId)
  const hasUnsavedChanges = openFiles.some((file) => file.hasUnsavedChanges)
  const handleFileSelect = (file: TemplateFile) => {
    openFile(file)
  }

  const handleSave = useCallback(async (fileId?: string) => {
    const targetFileId = fileId || activeFileId
    if (!targetFileId) return

    const fileToSave = openFiles.find((file) => file.id === targetFileId)
    if (!fileToSave) return

    const latestTemplateData = useFileExplorer.getState().templateData
    if (!latestTemplateData) return

    try {
      const filePath = findFilePath(fileToSave, latestTemplateData)
      if (!filePath) {
        return
      }
      const updatedTemplateData = JSON.parse(JSON.stringify(latestTemplateData))

      // @ts-ignore
      const updateFileContent = (items: any[]) =>
        // @ts-ignore
        items.map((item) => {
          if ("folderName" in item) {
            return { ...item, items: updateFileContent(item.items) };
          } else if (
            item.filename === fileToSave.filename &&
            item.fileExtension === fileToSave.fileExtension
          ) {
            return { ...item, content: fileToSave.content };
          }
          return item;
        });
      updatedTemplateData.items = updateFileContent(
        updatedTemplateData.items
      );

      // Sync with WebContainer
      if (writeFileSync) {
        await writeFileSync(filePath, fileToSave.content);
        lastSyncedContent.current.set(fileToSave.id, fileToSave.content);
        if (instance && instance.fs) {
          await instance.fs.writeFile(filePath, fileToSave.content);
        }
      }
      await saveTemplateData(updatedTemplateData);
      setTemplateData(updatedTemplateData);
      // Update open files
      const updatedOpenFiles = openFiles.map((f) =>
        f.id === targetFileId
          ? {
            ...f,
            content: fileToSave.content,
            originalContent: fileToSave.content,
            hasUnsavedChanges: false,
          }
          : f
      );
      setOpenFiles(updatedOpenFiles);

    }
    catch (error) {
      console.error("Error saving file:", error);
      throw error;
    }
  },
    [
      activeFileId,
      openFiles,
      writeFileSync,
      instance,
      saveTemplateData,
      setTemplateData,
      setOpenFiles,
    ])

  const handleSaveAll = useCallback(async () => {
    const unsavedFiles = openFiles.filter((f) => f.hasUnsavedChanges);

    if (unsavedFiles.length === 0) {
      return;
    }

    try {
      await Promise.all(unsavedFiles.map((f) => handleSave(f.id)));
    } catch (error) {
    }
  }, [openFiles, handleSave]);

  // Sync unsaved edits to the running WebContainer after a short debounce.
  useEffect(() => {
    if (!writeFileSync || openFiles.length === 0) return;

    const latestTemplateData = useFileExplorer.getState().templateData;
    if (!latestTemplateData) return;

    const unsavedFiles = openFiles.filter((file) => file.hasUnsavedChanges);
    if (unsavedFiles.length === 0) return;

    const timeoutId = window.setTimeout(() => {
      void Promise.all(
        unsavedFiles.map(async (file) => {
          const filePath = findFilePath(file, latestTemplateData);
          if (!filePath) return;

          try {
            await writeFileSync(filePath, file.content);
            lastSyncedContent.current.set(file.id, file.content);
          } catch (error) {
            console.error(`Failed to sync ${filePath} with WebContainer:`, error);
          }
        })
      );
    }, 500);

    return () => window.clearTimeout(timeoutId);
  }, [openFiles, writeFileSync]);

  //Keyboard save
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault()
        if (e.shiftKey) {
          e.preventDefault()
          void handleSaveAll()
        } else {
          void handleSave()
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [handleSave, handleSaveAll])

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] p-4">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-xl font-semibold text-red-600 mb-2">
          Something went wrong
        </h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <Button onClick={() => window.location.reload()} variant="destructive">
          Try Again
        </Button>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] p-4">
        <div className="w-full max-w-md p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-semibold mb-6 text-center">
            Loading Playground
          </h2>
          <div className="mb-8">
            <LoadingStep
              currentStep={1}
              step={1}
              label="Loading playground data"
            />
            <LoadingStep
              currentStep={2}
              step={2}
              label="Setting up environment"
            />
            <LoadingStep currentStep={3} step={3} label="Ready to code" />
          </div>
        </div>
      </div>
    );
  }

  // No template data
  if (!templateData) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] p-4">
        <FolderOpen className="h-12 w-12 text-amber-500 mb-4" />
        <h2 className="text-xl font-semibold text-amber-600 mb-2">
          No template data available
        </h2>
        <Button onClick={() => window.location.reload()} variant="outline">
          Reload Template
        </Button>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <TemplateFileTree
        data={templateData!}
        onFileSelect={handleFileSelect}
        selectedFile={activeFile}
        title="File Explorer"
        onAddFile={wrappedHandleAddFile}
        onAddFolder={wrappedHandleAddFolder}
        onDeleteFile={wrappedHandleDeleteFile}
        onDeleteFolder={wrappedHandleDeleteFolder}
        onRenameFile={wrappedHandleRenameFile}
        onRenameFolder={wrappedHandleRenameFolder}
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
                  onClick={() => void handleSave()}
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
                  onClick={() => void handleSaveAll()}
                  disabled={!hasUnsavedChanges}
                >
                  <Save className="h-4 w-4" /> All
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Save All(Ctrl+Shift+S)
              </TooltipContent>
            </Tooltip>

            <ToggleAI
              isEnabled={true}
              onToggle={()=>{}}
              suggestionLoading={false}
            />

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
                        onContentChange={(value) => {
                          activeFileId && updateFileContent(activeFileId, value)
                        }}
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
                              error={containerError}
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

export default function PlaygroundPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Loading playground...</div>}>
      <MainPlayGroundPage />
    </Suspense>
  )
}
