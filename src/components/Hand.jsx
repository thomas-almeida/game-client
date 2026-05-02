import React, { useState } from 'react';
import Card from './Card';

const Hand = ({ cards = [], setIsCardHovered, onCardClick, drawCards, selectedCard }) => {
    const [hoveredCardIndex, setHoveredCardIndex] = useState(null);

    return (
        <div>
            <div className="fixed bottom-[-25px] left-1/2 -translate-x-1/2 flex items-end">
                {cards.map((card, index) => {
                    const numCards = cards.length;
                    const centerIndex = (numCards - 1) / 2;
                    const rotationFactor = 6;
                    const CARD_WIDTH = 240;
                    const MIN_OVERLAP_VALUE = 50;
                    const MAX_OVERLAP_VALUE = 190;

                    let dynamicOverlap = 100 + (numCards - 6) * 10;
                    const overlap = Math.min(MAX_OVERLAP_VALUE, Math.max(MIN_OVERLAP_VALUE, dynamicOverlap));

                    const rotation = (index - centerIndex) * rotationFactor;
                    const translateX = (index - centerIndex) * 10;
                    const translateY = Math.abs(index - centerIndex) * 5;

                    const isSelected = selectedCard?.id === card.id;

                    return (
                        <div
                            key={card.id}
                            onMouseLeave={() => {
                                setHoveredCardIndex(null);
                            }}
                            onMouseEnter={() => {
                                setHoveredCardIndex(index);
                            }}
                            className={`relative transition-transform duration-200 ease-out hover:-translate-y-2 hover:-mt-6 hover:scale-[1.03] ${isSelected ? 'scale-110 -translate-y-4 -mt-8' : ''}`}
                            style={{
                                marginLeft: index === 0 ? 0 : -overlap,
                                transform: `rotate(${rotation}deg) translateX(${translateX}px) translateY(${translateY}px)`,
                                zIndex: hoveredCardIndex === index ? 999 : index,
                            }}
                        >
                            <Card
                                {...card}
                                onClick={(event) => onCardClick(card, event)}
                                isHovered={hoveredCardIndex === index}
                                isSelected={isSelected}
                            />
                        </div>
                    );
                })}
                <div
                    className="ml-36 overflow-hidden hover:scale-105 transition-all duration-60 cursor-pointer"
                    onClick={drawCards}
                >
                    <div
                        style={{
                            background: 'linear-gradient(180deg, rgba(58, 58, 58, 1) 0%, rgba(29, 29, 29, 1) 50%)',
                            border: `10px solid rgba(1, 1, 1, 0.74)`,
                            transformStyle: 'preserve-3d',
                        }}
                        className='w-[240px] h-[280px] border border-white/40 bg-black/60 p-4 rounded hover:shadow-2xl'
                    >
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Hand;
