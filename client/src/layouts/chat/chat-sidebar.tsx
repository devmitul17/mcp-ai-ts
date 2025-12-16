import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Plus } from "lucide-react"
import Chats from "./chats-list"
import { Button } from "@/components/ui/button"
import { Link } from "@tanstack/react-router"
import { NavUser } from "./nav-user"

function ChatSidebar() {
    return (
        <Sidebar>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <Button className="mt-4 w-full cursor-pointer" asChild>
                            <Link to="/">
                                New Chat
                                <Plus className="" />
                            </Link>
                        </Button>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <Chats />
            </SidebarContent>
            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    )
}

export default ChatSidebar