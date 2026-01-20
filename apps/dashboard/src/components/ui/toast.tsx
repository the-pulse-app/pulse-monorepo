import { useEffect } from 'react';

type ToastProps = {
    message: string;
    onClose: () => void;
    variant?: 'elementcopied' | 'alreadyreviewed'; // 'alreadyreviewed' será la variante sin botón aceptar
};

export function Toast({ message, onClose, variant = 'elementcopied' }: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(onClose, 3000); //  3 segundos
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <>
            {/* Backdrop con blur */}
            <div
                onClick={onClose}
                style={{
                    position: 'fixed',
                    inset: 0,
                    backgroundColor: 'rgba(0,0,0,0.45)',
                    backdropFilter: 'blur(8px)',
                    WebkitBackdropFilter: 'blur(8px)',
                    zIndex: 9998,
                }}
            />

            {/* Popup */}
            <div
                style={{
                    position: 'fixed',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    background: '#0C0C0C',
                    color: '#FFFFFF',
                    padding: variant === 'elementcopied' ? '24px 22px 20px' : '20px 20px',
                    borderRadius: 20,
                    width: 320,
                    boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
                    zIndex: 9999,
                    textAlign: 'center',
                }}
            >
                {/* Botón cerrar */}
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        background: 'transparent',
                        border: 'none',
                        color: '#C4C4C4',
                        fontSize: 18,
                        cursor: 'pointer',
                    }}
                    aria-label="Cerrar"
                >
                    ✕
                </button>

                {/* Mensaje */}
                <p
                    style={{
                        fontSize: 20,
                        letterSpacing: -0.25,
                        fontWeight: '600',
                        marginBottom: variant === 'elementcopied' ? 20 : 10,
                        fontFamily: 'system-ui, -apple-system, sans-serif',
                    }}
                >
                    {message}
                </p>

                {/* Botón acción solo si es 'elementcopied' */}
                {variant === 'elementcopied' && (
                    <button
                        onClick={onClose}
                        style={{
                            background: '#CDDC2A',
                            color: '#0C0C0C',
                            border: 'none',
                            borderRadius: 18,
                            padding: '10px 18px',
                            fontWeight: 600,
                            fontSize: 14,
                            cursor: 'pointer',
                        }}
                    >
                        Aceptar
                    </button>
                )}
            </div>
        </>
    );
}
