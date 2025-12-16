import ChatSidebar from './chat-sidebar'
import { SidebarProvider } from '@/components/ui/sidebar'
import { Fragment } from 'react/jsx-runtime'
import ChatHeader from './chat-header'
import { ScrollArea } from '@/components/ui/scroll-area'

function ChatLayout({ children }: { children: React.ReactNode }) {
    return (
        <Fragment>
            <SidebarProvider>
                <ChatSidebar />
                <main className='w-full'>
                    <ChatHeader />
                    <ScrollArea className="max-h-chat-area h-dvh w-full">
                        {children}
                    </ScrollArea>
                </main>
            </SidebarProvider>
        </Fragment>
    )
}

export default ChatLayout