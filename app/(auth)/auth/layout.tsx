import React from "react";

const AuthLayout = ({children}:{children:React.ReactNode})=>{
    return(
        <main className="flex min-h-screen w-full flex-col items-center justify-center overflow-y-auto px-4 py-8 bg-zinc-800">
            {children}
        </main>
    )
}

export default AuthLayout