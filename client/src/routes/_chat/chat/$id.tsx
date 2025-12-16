import ChatPage from '@/pages/chats/chat'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_chat/chat/$id')({
  head: (data) => {
    const { title }: { title?: string } = data.match.search
    return ({
      meta: [
        {
          name: 'description',
          content: `chat page for ${title}`,
        },
        {
          title: title || 'Chat',
        },
      ]
    })
  },
  component: ChatPage,
})
