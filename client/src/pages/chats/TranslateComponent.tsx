import { useEffect, useState } from 'react'
import translate from "translate";
export type Options = string | { from?: string; to?: string }
function TranslateComponent({ text, opts }: { text: string, opts?: Options }) {
    const [TranslateText, setTranslateText] = useState('')
    useEffect(() => {
        (async () => {
            const t = await translate(text, opts);
            setTranslateText(t)

        })();
        return () => {

        }
    }, [text])

    return (
        <div>{TranslateText}</div>
    )
}

export default TranslateComponent