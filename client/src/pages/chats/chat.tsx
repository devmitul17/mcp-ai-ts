import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Fragment } from "react/jsx-runtime";
import { fetchMessage, streamChat } from "./services";
import { useParams, useSearch } from "@tanstack/react-router";
import { Loader2, Send } from "lucide-react";
import { z } from "zod";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
} from "@/components/ui/form"
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import ChatBody from "./chat-body";
import { useStreamStore } from "@/stores/stream";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useRef } from "react";
import { processStream } from "./parseAIResponse";

function ChatPage() {
    const { id } = useParams({ from: '/_chat/chat/$id' })
    const { data, isSuccess, isLoading } = useQuery({
        queryKey: ['chat', id],
        queryFn: () => fetchMessage(id),
        enabled: Boolean(id)
    })

    const scrollAreaRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const scrollArea = scrollAreaRef.current?.querySelector(
            '[data-radix-scroll-area-viewport]'
        )
        if (scrollArea) {
            scrollArea.scrollTop = scrollArea.scrollHeight
        }
        return () => {

        }
    }, [data])

    return (
        <Fragment>
            {isLoading &&
                <div className="absolute w-full h-full z-10 bg-muted/80 flex justify-center items-center">
                    <Loader2 className="animate-spin mx-auto text-red size-12" />
                </div>
            }
            <div className="w-full h-chat-area relative flex flex-col justify-end items-center pb-8 scroll-smooth">
                {isSuccess &&
                    <ScrollArea className="w-full mx-auto h-auto max-h-[calc(100dvh_-_144px)] py-2 scroll-mb-5" ref={scrollAreaRef} id="chat-scroll-area">
                        <ChatBody chat={data.data.chat} />
                    </ScrollArea>
                }
                <ChatInput id={id} />
            </div>
        </Fragment>
    )
}

export default ChatPage

const formSchema = z.object({
    message: z.string().min(2),
})

const ChatInput = ({ id }: { id: string }) => {
    const { mcp }: { mcp: boolean } = useSearch({ from: "__root__" });
    const { toggleThinking, writeResponse, writeThought, toggleStreaming, setId } = useStreamStore((state) => state)
    const queryClient = useQueryClient()
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            message: "",
        },
    })

    const mutation = useMutation({
        mutationFn: (data: {
            message: string;
        }) => streamChat(id, data, mcp),
        onSuccess: async (response) => {
            toggleStreaming(true)
            form.reset()
            queryClient.invalidateQueries({ queryKey: ['chat', id] })

            if (!response.body) {
                throw new Error("ReadableStream not supported or no response body");
            }

            const reader = response.body.getReader();
            toggleThinking(true)
            await processStream(reader, writeResponse, writeThought, toggleThinking)
            toggleStreaming(false)
            setId("")
            queryClient.invalidateQueries({ queryKey: ['chat', id] })
        }
    })

    function onSubmit(values: z.infer<typeof formSchema>) {
        const data = { message: values.message }
        mutation.mutate(data)
        setId(id)
    }
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className='w-full'>
                <div className='w-full max-w-[80%] mx-auto relative'>
                    <FormField
                        control={form.control}
                        name="message"
                        render={({ field }) => (
                            <FormItem>
                                <FormControl>
                                    <Textarea className='resize-none min-h-12 max-h-28 pt-3' {...field} />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                    <div className='h-full absolute right-2 top-0 flex justify-center items-center'>
                        <Button size={'icon'} className='cursor-pointer' disabled={!form.watch('message') || mutation.isPending}>
                            {mutation.isPending ? <Loader2 className='size-5 animate-spin' /> : <Send className='size-5' />}
                        </Button>
                    </div>
                </div>
            </form>
        </Form>
    )
}