"use client"
import { usePlayGround } from '@/modules/playground/hooks/usePlayGround'
import { useParams } from 'next/navigation'
import { Suspense } from 'react'

const MainPlayGroundContent = () => {
    const {id} = useParams<{id:string}>()
    const {playGroundData,templateData} = usePlayGround(id)
    console.log(`playgroundData: ${playGroundData}`)
    console.log(`templateData: ${templateData}`)
  
    return (
    <div>
      {id}
    </div>
  )
}

const MainPlayGroundPage = () => {
  return (
    <Suspense fallback={<div>Loading playground...</div>}>
      <MainPlayGroundContent />
    </Suspense>
  )
}

export default MainPlayGroundPage
