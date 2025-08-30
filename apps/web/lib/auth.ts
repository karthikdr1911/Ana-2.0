import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { redirect } from "next/navigation"

export async function getCurrentUser() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    redirect("/api/auth/signin")
  }
  return session.user
}

export async function checkUserAccess() {
  const user = await getCurrentUser()
  const allowedEmail = process.env.APP_SINGLE_USER_EMAIL
  
  if (user.email !== allowedEmail) {
    throw new Error("Unauthorized access")
  }
  
  return user
}

export async function getUserId() {
  const user = await getCurrentUser()
  const { data, error } = await supabase
    .from('users')
    .select('id')
    .eq('email', user.email)
    .single()
    
  if (error || !data) {
    throw new Error("User not found in database")
  }
  
  return data.id
}
