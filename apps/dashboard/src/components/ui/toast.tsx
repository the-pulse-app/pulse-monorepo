import { useEffect } from 'react';

export function Toast({
    message,
    onClose,
}: {
    message: string;
    onClose: () => void;
}) {
    useEffect(() => {
        const timer = setTimeout(onClose, 2500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div
            style={{
                position: 'fixed',
                bottom: 24,
                left: '50%',
                transform: 'translateX(-50%)',
                background: '#000000',
                color: '#CDDC2A',
                padding: '14px 20px',
                borderRadius: 26,
                fontWeight: 600,
                fontSize: 14,
                boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
                zIndex: 9999,
            }}
        >
            {message}
        </div>
    );
}