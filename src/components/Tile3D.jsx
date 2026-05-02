export default function Tile3D({ tile, x, y, onClick, mid, isHighlighted, isCardHovered, TILE_SIZE }) {
    const getTerrainStyle = (type) => {
        switch (type) {
            case 'white':
                return {
                    backgroundColor: '#c5c5c55b',
                    borderTop: '3px solid #353535ff',
                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1), 0 4px 8px rgba(0,0,0,0.1)'
                };
            default:
                return {};
        }
    };

    return (
        <div
            onClick={() => onClick()}
            className={`relative tile ${isHighlighted ? 'animate-pulse-custom' : ''}`}
            style={{
                cursor: 'pointer',
                width: TILE_SIZE,
                height: TILE_SIZE,
                ...getTerrainStyle(tile.type),
                border: '1px solid rgba(0,0,0,0.2)',
                borderRadius: '6px',
                boxSizing: 'border-box',
                marginTop: tile.owner === 'player' && y === mid ? 12 : 0,
                '--tw-animation-duration': '1s', // Tailwind custom property for animation duration
                '--tw-animation-iteration-count': 'infinite', // Tailwind custom property for animation iteration count
            }}
        >
            {tile.owner === 'player' && (
                <div
                    className={`absolute inset-0 ${isCardHovered ? 'animate-pulse-custom' : 'opacity-30'}`}>
                </div>
            )}
            {tile.owner === 'cpu' && (
                <div className="absolute inset-0 rounded ring-2 ring-slate-600 opacity-30" />
            )}
            <p>{x},{y}</p>
            {tile.occupied && (
                <div className="absolute inset-0 top-0 left-2 shadow-lg flex items-center justify-center">
                    <div className="text-4xl relative transform scale-140 translate-z-10"
                        style={{
                            perspective: '40px',
                            transformStyle: 'preserve-3d',
                        }}
                    >
                        <div
                            style={{
                                transformStyle: 'preserve-3d',
                                transform: 'rotateX(-30deg)',
                            }}
                        >
                            {tile.occupied.icon}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
