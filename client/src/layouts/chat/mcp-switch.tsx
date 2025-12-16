import { Switch } from "@/components/ui/switch";
import { useNavigate, useSearch } from "@tanstack/react-router";

function McpSwitch() {
    const q: any = useSearch({ from: "__root__" });
    const navigate = useNavigate();

    const mcp = q.mcp || false;

    const handleToggle = (value: boolean) => {
        navigate({ search: { ...q, mcp: value } });
    };

    return (
        <div className="flex justify-center items-center gap-2 pr-2">
            <div className="font-medium">MCP Tools</div>
            <Switch checked={mcp} onCheckedChange={handleToggle} />
        </div>
    );
}

export default McpSwitch;
