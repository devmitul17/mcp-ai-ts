import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, Send } from 'lucide-react'
import { initChat } from './services'
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useForm } from 'react-hook-form'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
} from "@/components/ui/form"
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useStreamStore } from "@/stores/stream";

const formSchema = z.object({
    message: z.string().min(2),
})

function NewChatPage() {
    const { mcp }: { mcp: boolean } = useSearch({ from: "__root__" });
    const { toggleThinking, writeResponse, writeThought, toggleStreaming, thinking } = useStreamStore((state) => state)
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            message: "",
        },
    })

    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const mutation = useMutation({
        mutationFn: (data: any) => initChat(data, mcp),
        onSuccess: async (response) => {
            if (!response.body) {
                throw new Error("ReadableStream not supported or no response body");
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder("utf-8");
            let isDone = false
            let jsonRes = {}
            let streaming = false
            toggleStreaming(true)
            toggleThinking(true)
            let x: any = {};
            while (true) {
                const { value, done } = await reader.read();
                if (done) break;
                const chunk = decoder.decode(value, { stream: true });

                if (chunk.includes('done')) {
                    isDone = true
                }

                if (streaming) {
                    isDone = false;
                    initMessage(chunk, x.hasOwnProperty('thinking'))
                    if (chunk === "</think>") {
                        x['thinking'] = true
                    }
                }

                // start
                if (chunk.includes('done') && isDone) {
                    const chuckarr = chunk.split("\n")
                    jsonRes = JSON.parse(chuckarr[1])
                    streaming = true;
                    form.reset()
                    queryClient.invalidateQueries({ queryKey: ['chats'] })
                    const { chatId: id, title } = jsonRes as any;
                    navigate({
                        to: "/chat/$id", params: {
                            id
                        },
                        search: {
                            mcp,
                            title
                        }
                    })
                } // end

            }
            toggleStreaming(false)
            const { chatId: id } = jsonRes as any;
            queryClient.invalidateQueries({ queryKey: ['chat', id] })
        },
    })


    function initMessage(chunk: string, thinking: boolean) {
        if (thinking) {
            toggleThinking(false)
            writeResponse(chunk)
        } else {
            writeThought(chunk.replace("<think>", "").replace("</think>", ""))
        }
    }

    function onSubmit(values: z.infer<typeof formSchema>) {
        const data = { message: values.message }
        mutation.mutate(data)
    }

    return (
        <div className="flex min-h-chat-area flex-col items-center justify-center">
            <div className='w-full flex flex-col items-start h-24'>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className='w-full'>
                        <div className='max-w-xl w-full mx-auto relative'>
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
                {thinking && <div className='w-fit mx-auto py-4 flex justify-center items-center gap-2 text-muted-foreground'>
                    <Loader2 className='animate-spin' />
                    <span>AI processing...</span>
                </div>}
            </div>
        </div>
    )
}

export default NewChatPage