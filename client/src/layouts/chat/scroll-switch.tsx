import { Switch } from '@/components/ui/switch'
import { useUIStore } from '@/stores/ui';
import { useNavigate, useSearch } from '@tanstack/react-router';
function ScrollSwitch() {
    const { autoScroll, toggleScroll } = useUIStore((s) => s)
    const q: any = useSearch({ from: "__root__" });
    const navigate = useNavigate();

    const scroll = q.scroll || autoScroll;

    const handleToggle = (value: boolean) => {
        navigate({ search: { ...q, scroll: value } });
        toggleScroll(value)
    };
    return (
        <div className="flex justify-center items-center gap-2">
            <div className="font-medium">Auto Scroll</div>
            <Switch checked={scroll} onCheckedChange={handleToggle} />
        </div>
    )
}

export default ScrollSwitch