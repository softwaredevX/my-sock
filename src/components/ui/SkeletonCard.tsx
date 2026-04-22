export default function SkeletonCard() {
    return (
        <div className="glass-card overflow-hidden flex flex-col h-[400px]">
            <div className="h-44 skeleton" />
            <div className="p-5 flex flex-col flex-1 space-y-4">
                <div className="w-20 h-5 rounded-full skeleton" />
                <div className="w-full h-7 rounded-lg skeleton" />
                <div className="space-y-2">
                    <div className="w-[90%] h-3 rounded skeleton" />
                    <div className="w-[70%] h-3 rounded skeleton" />
                </div>
                <div className="flex gap-2 mt-auto">
                    <div className="flex-1 h-10 rounded-xl skeleton" />
                    <div className="flex-1 h-10 rounded-xl skeleton" />
                </div>
            </div>
        </div>
    );
}
