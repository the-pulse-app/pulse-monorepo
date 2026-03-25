export async function copyToClipboard(text: string): Promise<void> {
  // Prefer modern clipboard API when available.
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  // Fallback for older browsers / insecure contexts.
  if (typeof document === 'undefined') {
    throw new Error('La API del portapapeles no está disponible');
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', 'true');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '0';
  textarea.style.opacity = '0';

  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  try {
    const ok = document.execCommand('copy');
    if (!ok) {
      throw new Error('Falló `document.execCommand("copy")`');
    }
  } finally {
    document.body.removeChild(textarea);
  }
}
