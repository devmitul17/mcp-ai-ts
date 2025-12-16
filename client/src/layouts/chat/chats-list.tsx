import {
    SidebarGroup, SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { fetchChats } from "./services"
import { useQuery } from "@tanstack/react-query"
import { Ellipsis, Loader2 } from "lucide-react"
import PrefetchLink from "./prefetch-link"
import { ScrollArea } from "@/components/ui/scroll-area"
import { formatDistanceToNow, isToday } from "date-fns"
import { Button } from "@/components/ui/button"
import { useStreamStore } from "@/stores/stream";

function Chats() {
    const { data, isSuccess, isLoading } = useQuery({ queryKey: ['chats'], queryFn: fetchChats })
    const id = useStreamStore((state) => state.id)
    return (
        <SidebarGroup>
            <SidebarGroupLabel>
                Chats
                {isLoading && <Loader2 className="animate-spin mx-4" />}
            </SidebarGroupLabel>
            {isSuccess &&
                <ScrollArea className="h-[720px] -mr-2">
                    {(data.chats).map((obj: any) => (
                        <SidebarGroupContent key={`Group_${obj.date}`}>
                            <SidebarGroupLabel>
                                {isToday(obj.date) && 'Today' || formatDistanceToNow(obj.date, { addSuffix: true })}
                            </SidebarGroupLabel>
                            <SidebarMenu className="max-w-[232px] p-0 pl-2 mb-2">
                                {(obj.data).map((chat: any) => (
                                    <SidebarMenuItem key={chat.id}>
                                        <div className="flex justify-between items-center gap-x-1 relative">
                                            {id == chat.id && <Loader2 className="animate-spin size-5 -mr-2" />}
                                            <PrefetchLink {...chat} />
                                            <Button size={'icon'} variant={'ghost'} className="m-0 p-0 size-7">
                                                <Ellipsis className="size-4" />
                                            </Button>
                                        </div>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    ))}
                </ScrollArea>
            }
        </SidebarGroup >
    )
}

export default Chats