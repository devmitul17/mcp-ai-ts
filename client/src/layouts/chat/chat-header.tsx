import { ThemeToggle } from '@/components/theme-toggle'
import { SidebarTrigger } from '@/components/ui/sidebar'
import McpSwitch from './mcp-switch'
import ScrollSwitch from './scroll-switch'


function ChatHeader() {
    return (
        <nav className="w-full border-b h-16">
            <div className="w-full flex flex-wrap items-center justify-between mx-auto h-16 px-4">
                <SidebarTrigger />
                <div className='flex justify-center items-center space-x-2 divide-x-2'>
                    <McpSwitch />
                    <ScrollSwitch />
                </div>
                <div className="hidden w-full md:block md:w-auto" id="navbar-solid-bg">
                    <div className="flex md:order-2 space-x-3 gap-x-2 md:space-x-0 rtl:space-x-reverse">
                        <ThemeToggle />
                    </div>
                </div>
            </div>
        </nav>
    )
}

export default ChatHeader