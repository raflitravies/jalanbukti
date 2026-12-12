export default function GlobalLoading() {
    return (
        <div className="min-h-screen bg-light-surface flex flex-col items-center justify-center gap-3">
            <div className="w-9 h-9 rounded-full border-4 border-teal/25 border-t-teal animate-spin" />
            <p className="font-body text-body-sm text-light-on-surface-variant">Memuat JalanBukti...</p>
        </div>
    );
}