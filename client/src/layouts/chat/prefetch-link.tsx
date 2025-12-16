import { queryClient } from '@/App'
import { SidebarMenuButton } from '@/components/ui/sidebar'
import { fetchMessage } from '@/pages/chats/services'
import { Link, useRouter, useSearch } from '@tanstack/react-router'
import Markdown from 'react-markdown'
import { ForesightManager, type ForesightRegisterOptionsWithoutElement } from 'js.foresight'
import { useEffect, useRef } from 'react'
type ForesightButtonProps = {
    registerOptions: ForesightRegisterOptionsWithoutElement
}

interface Props extends ForesightButtonProps { id: string, title: string }
const PrefetchLink = (props: Props) => {
    const router = useRouter()
    const buttonRef = useRef<HTMLButtonElement>(null)
    const q = useSearch({ from: "__root__" });
    const { id, title, registerOptions } = props
    useEffect(() => {
        if (!buttonRef.current) {
            return
        }

        const { unregister } = ForesightManager.instance.register({
            element: buttonRef.current,
            callback: async () => await preload(id),

        })

        return () => {
            unregister()
        }
    }, [buttonRef, registerOptions])

    async function preload(chatid: string) {
        try {
            await router.preloadRoute({
                to: '/chat/$id',
                params: { id: chatid },
            })

            await queryClient.prefetchQuery({
                queryKey: ['chat', chatid],
                queryFn: () => fetchMessage(chatid),
                staleTime: 60 * 60,
            })

        } catch (err) {
            // Failed to preload route
            console.error('preload err', err)
        }
    }

    return (
        <SidebarMenuButton asChild ref={buttonRef} className='truncate'>
            <Link to={`/chat/$id`} params={{ id: id }} search={{ ...q, title: title.replace(/"/g, "") }}>
                <span className='truncate w-fit'>
                    <Markdown>{title.replace(/"/g, "")}</Markdown>
                </span>
            </Link>
        </SidebarMenuButton>
    )
}

export default PrefetchLink