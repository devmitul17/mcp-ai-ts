import { Fragment } from "react/jsx-runtime";
import { processLlmContent } from "./services";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import { useEffect, useState } from "react";
import Markdown from "react-markdown";
import "github-markdown-css/github-markdown.css"
import { Bot, BrainCircuit, Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useParams } from "@tanstack/react-router";
import { useStreamStore } from "@/stores/stream";
import { useUIStore } from "@/stores/ui";

type Messages = {
    id: string,
    chatId: string,
    role: 'user' | 'assistant' | 'system' | 'human',
    content: string,
    userId: number,
    createdAt: string
}

interface Props {
    chat: { messages: Messages[] }
}
// Define the interface for the store


function ChatBody({ chat }: Props) {
    const { id: ChatId } = useParams({ from: '/_chat/chat/$id' })
    const { messages } = chat
    const { streaming: isStreaming, id } = useStreamStore((state) => state)
    return (
        <Fragment>
            <div className="my-2 w-full max-w-[80%] flex flex-col-reverse mx-auto gap-y-2">
                {(isStreaming && id == ChatId) && <StreamBotMessage />}
                {
                    messages.map((msg) => {
                        if (msg.role == 'user') {
                            return (
                                <div key={msg.id} className="flex flex-row-reverse">
                                    <div className="rounded-2xl rounded-ee-none border py-2.5 px-4 max-w-xl bg-foreground/95 text-background">
                                        <Markdown>
                                            {msg.content}
                                        </Markdown>
                                    </div>
                                </div>
                            )
                        } else if (msg.role == 'assistant') {
                            return <Botmessage key={msg.id} content={msg.content} />
                        }
                    })
                }
            </div>
        </Fragment >
    )
}

export default ChatBody

const Botmessage = ({ content }: { content: string }) => {
    const [message, setMessage] = useState({
        thought: '',
        answer: ''
    })
    useEffect(() => {
        const cb = async () => {
            const res = await processLlmContent(content)
            setMessage({
                thought: res.thinking.replace(/<think>/g, "").replace(/<\/think>/g, ""),
                answer: res.answer
            })
        }
        cb()
        return () => {

        }
    }, [content])
    return (
        <div className="flex flex-row gap-1.5 items-start">
            <Avatar className="size-10">
                <AvatarImage src="" />
                <AvatarFallback><Bot /></AvatarFallback>
            </Avatar>
            <div className="rounded-2xl border py-2.5 pt-1 px-4 max-w-4xl bg-muted">
                <Accordion type="single" collapsible>
                    <AccordionItem value="item-1" className="">
                        <AccordionTrigger className="pb-2.5 text-muted-foreground">
                            <span className="flex justify-start items-center gap-1">
                                <BrainCircuit className="size-4.5" /> AI Thought
                            </span>
                        </AccordionTrigger>
                        <AccordionContent className="text-muted-foreground markdown-body small-markdown">
                            <Markdown>
                                {message.thought}
                            </Markdown>
                            <Separator />
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>

                <div className="markdown-body">
                    <Markdown>
                        {message.answer}
                    </Markdown>
                </div>
            </div>
        </div>
    )
}

const StreamBotMessage = () => {
    const stream = useStreamStore((state) => state)
    const { autoScroll } = useUIStore((s) => s)
    useEffect(() => {
        setTimeout(() => {
            const scrollAreaRef = document.getElementById('chat-scroll-area');
            const scrollArea = scrollAreaRef && scrollAreaRef.querySelector('[data-radix-scroll-area-viewport]');

            if (scrollArea && autoScroll) {
                scrollArea.scrollTop = scrollArea.scrollHeight
            }
        }, 1500);
        return () => {

        }
    }, [stream.thought, stream.response])

    return (
        <div className="flex flex-row gap-1.5 items-start">
            <Avatar className="size-10">
                <AvatarImage src="" />
                <AvatarFallback><Bot /></AvatarFallback>
            </Avatar>
            <div className="rounded-2xl border py-2.5 pt-1 px-4 max-w-4xl bg-muted">
                <Accordion type="single" collapsible>
                    <AccordionItem value="item-1" className="">
                        <AccordionTrigger className="pb-2.5 text-muted-foreground">
                            {stream.thinking ?
                                <span className="flex justify-start items-center gap-1">
                                    <Loader2 className="size-4.5 animate-spin" /> AI Thinking..
                                </span>
                                :
                                <span className="flex justify-start items-center gap-1">
                                    <BrainCircuit className="size-4.5" /> AI Thought
                                </span>}
                        </AccordionTrigger>
                        <AccordionContent className="text-muted-foreground markdown-body small-markdown">
                            <Markdown>
                                {stream.thought}
                            </Markdown>
                            <Separator />
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>

                <div className="markdown-body">
                    <Markdown>
                        {stream.response}
                    </Markdown>
                </div>
            </div>
        </div>
    )
}