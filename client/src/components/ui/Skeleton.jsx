const Pulse = ({ className }) => <div aria-hidden className={'animate-pulse rounded-lg bg-surface-subtle ' + className} />
export const CarCardSkeleton = () => <div role="status" aria-label="Loading vehicle" className="panel p-3"><Pulse className="aspect-[16/10]" /><Pulse className="mt-5 h-4 w-2/3" /><Pulse className="my-4 h-4 w-1/3" /></div>
export const CarDetailsSkeleton = () => <div role="status" aria-label="Loading vehicle details" className="shell py-10"><Pulse className="h-10 w-1/2" /><Pulse className="mt-6 aspect-[16/8]" /></div>
export const TableSkeleton = () => <div role="status" aria-label="Loading records" className="panel grid gap-4 p-5">{[1, 2, 3, 4].map(row => <Pulse key={row} className="h-10" />)}</div>
export const DashboardSkeleton = () => <div className="grid gap-4"><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[1, 2, 3, 4].map(row => <Pulse key={row} className="h-24" />)}</div><TableSkeleton /></div>
