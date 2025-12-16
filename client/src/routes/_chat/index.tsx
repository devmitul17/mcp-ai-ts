import NewChatPage from '@/pages/chats/new-chat'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_chat/')({
    component: NewChatPage,
})