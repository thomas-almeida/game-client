export default function Slot() {
    return (
        <>
            <div
                style={{
                    background: 'linear-gradient(180deg, rgba(132, 132, 132, 0.05) 0%, rgba(77, 77, 77, 0.4) 50%)',
                    border: `10px solid rgba(1, 1, 1, 0.17)`,
                    transformStyle: 'preserve-3d',
                }}
                className='w-[200px] h-[240px] border border-white/40 bg-black/60 cursor-pointer p-4 rounded hover:shadow-2xl'
            >
            </div>
        </>
    )
}