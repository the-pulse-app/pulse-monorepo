import { X } from 'lucide-react';
import { useState } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  submitLabel?: string;
  successTitle?: string;
  successMessage?: string;
  children?: React.ReactNode;
  onSubmit?: (email: string) => void;
  isLoading?: boolean;
  error?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  submitLabel,
  successTitle,
  successMessage,
  children,
  onSubmit,
  isLoading,
  error,
}: ModalProps) {
  const [email, setEmail] = useState('');
  const [isValidEmail, setIsValidEmail] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    setIsValidEmail(validateEmail(value));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValidEmail && onSubmit) {
      onSubmit(email);
      setIsSubmitted(true);
    }
  };

  const handleClose = () => {
    setEmail('');
    setIsValidEmail(false);
    setIsSubmitted(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-in fade-in duration-300">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/90 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal Content */}
      <div className="relative bg-black border border-gray-800 rounded-2xl p-6 sm:p-8 max-w-md w-full mx-4 animate-in slide-in-from-bottom-4 duration-500">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-[#CDDC2A] transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Modal Header */}
        <h2
          className="text-2xl font-bold text-white mb-6 pr-8 uppercase"
          style={{
            fontFamily: "'Montserrat', 'Futura PT', sans-serif",
          }}
        >
          {title}
        </h2>

        {/* Modal Body */}
        <div className="text-white">
          {children || (
            <div className="text-center">
              {!isSubmitted ? (
                <>
                  <p
                    className="text-lg mb-6 text-white/90"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    {description ||
                      'Únete a la lista de espera y sé el primero en experimentar Pulse.'}
                  </p>

                  {/* Email Form */}
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <input
                        type="email"
                        value={email}
                        onChange={handleEmailChange}
                        placeholder="tu@email.com"
                        className={`w-full bg-transparent border-2 rounded-full px-4 py-3 text-white placeholder-gray-400 focus:outline-none transition-colors ${
                          email && !isValidEmail
                            ? 'border-red-500 focus:border-red-500'
                            : isValidEmail
                              ? 'border-[#CDDC2A] focus:border-[#CDDC2A]'
                              : 'border-gray-600 focus:border-[#CDDC2A]'
                        }`}
                        style={{
                          fontFamily: "'Inter', sans-serif",
                        }}
                        required
                      />
                      {email && !isValidEmail && (
                        <p
                          className="text-red-400 text-sm mt-2 text-left"
                          style={{
                            fontFamily: "'Inter', sans-serif",
                          }}
                        >
                          Ingresá un email válido
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={!isValidEmail || isLoading}
                      className={`w-full py-3 rounded-full font-bold transition-all uppercase ${
                        isValidEmail && !isLoading
                          ? 'bg-cta text-black hover:opacity-90'
                          : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      }`}
                      style={{
                        fontFamily: "'Montserrat', 'Futura PT', sans-serif",
                        boxShadow: isValidEmail
                          ? '0px 2px 10px rgba(101, 100, 219, 0.52)'
                          : 'none',
                      }}
                    >
                      {isLoading
                        ? 'ENVIANDO...'
                        : submitLabel || 'UNIRSE A LA LISTA'}
                    </button>

                    {error && (
                      <p
                        className="text-red-400 text-sm mt-2"
                        style={{
                          fontFamily: "'Inter', sans-serif",
                        }}
                      >
                        Error: {error}
                      </p>
                    )}
                  </form>
                </>
              ) : (
                <div className="py-4">
                  <h3
                    className="text-xl font-bold mb-2 uppercase text-[#CDDC2A]"
                    style={{
                      fontFamily: "'Montserrat', 'Futura PT', sans-serif",
                    }}
                  >
                    {successTitle || '¡Listo!'}
                  </h3>
                  <p
                    className="text-white/90"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    {successMessage ||
                      'Te notificaremos cuando Pulse esté disponible.'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
